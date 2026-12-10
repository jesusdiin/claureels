import fs from "node:fs";
import { ESCENA_NAMES, MOTIVO_NAMES, OBJETO_NAMES } from "../helpers/catalogo.mjs";
import { validarWidget } from "../validators/widget.mjs";
import { r2 } from "../helpers/numeros.mjs";
import { revisarTono } from "../validators/tono.mjs";
import { revisarOriginalidad } from "../validators/originalidad.mjs";
import { revisarVariedad } from "../validators/variedad.mjs";
import { srtTime } from "../helpers/srt.mjs";
import { MAX_FRASES, MAX_SEG, MIN_FRASES, MIN_SEG } from "../helpers/duracion.mjs";
import { PROMPT } from "../utils/paths.mjs";
import { aplicarPerfil } from "../helpers/perfil-prompt.mjs";
import { leerPerfil } from "../repository/perfiles.mjs";
import { pedirAClaude } from "../utils/claude.mjs";
export const interpretarGuion = (texto, { excluir, perfil = leerPerfil() } = {}) => {
  const ini = texto.indexOf("{"), fin = texto.lastIndexOf("}");
  let datos;
  try {
    datos = JSON.parse(texto.slice(ini, fin + 1));
  } catch {
    return { ok: false, errores: ["La respuesta de Claude no es JSON válido"], avisos: [], srt: texto.trim(), cues: 0, titulo: "", frases: [], json: null };
  }
  const errores = [];
  const frases = Array.isArray(datos.frases) ? datos.frases : [];
  if (frases.length < MIN_FRASES || frases.length > MAX_FRASES) errores.push(`Tiene ${frases.length} frases; deben ser entre ${MIN_FRASES} y ${MAX_FRASES}`);
  frases.forEach((f, i) => {
    if (!f?.texto?.trim()) errores.push(`Frase ${i + 1}: sin texto`);
    if (!(f?.segundos >= 2 && f?.segundos <= 5.5)) errores.push(`Frase ${i + 1}: segundos debe estar entre 2 y 5.5`);
    if (!MOTIVO_NAMES.includes(f?.motivo)) errores.push(`Frase ${i + 1}: la escena "${f?.motivo}" no existe`);
    if (f?.objeto && !OBJETO_NAMES.includes(f.objeto)) errores.push(`Frase ${i + 1}: el objeto "${f.objeto}" no existe`);
    errores.push(...validarWidget(f?.widget, `Frase ${i + 1}`));
  });
  // tiempos: cada frase dura lo que dice Claude, con 0,2 s de pausa entre frases
  let t = 0.2;
  const cues = frases.map((f) => {
    const start = r2(t);
    const end = r2(t + Number(f?.segundos ?? 0));
    t = end + 0.2;
    return { start, end, text: String(f?.texto ?? "").trim() };
  });
  const total = cues.length ? cues[cues.length - 1].end : 0;
  if (total < MIN_SEG || total > MAX_SEG) errores.push(`Dura ${total.toFixed(1)} s con las pausas; debe quedar entre ${MIN_SEG} y ${MAX_SEG} s`);
  errores.push(...revisarTono([datos.titulo, ...frases.map((f) => f?.texto)], perfil));
  const orig = revisarOriginalidad(frases.map((f) => f?.texto), excluir);
  errores.push(...orig.bloqueos);
  errores.push(...revisarVariedad(frases.map((f) => ({ motivo: f?.motivo, objeto: f?.objeto }))));

  const srt = cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n");
  const ultima = cues[cues.length - 1];
  // con cierre en el perfil (eslogan o botón), lleva el logo y el video deja ~3 s al final para verlo
  const conCierre = !!(perfil.cierre?.tagline || perfil.cierre?.cta);
  const cierre = { ...perfil.cierre, logo: conCierre && !!perfil.logo };
  const json = {
    perfil: perfil.id,
    escena: "motivos",
    motivos: frases.map((f, i) => ({ cue: i + 1, motivo: f?.motivo, objeto: f?.objeto, widget: f?.widget, descripcion: f?.descripcion ?? "" })),
    recording: { kind: "none" },
    phoneIn: { cue: 1, offset: 0 },
    statAt: { cue: cues.length, offset: 0 },
    endAt: { cue: cues.length, offset: r2(ultima.end - ultima.start) + (conCierre ? 0.3 : 0.4) },
    ...(conCierre ? { durationSec: r2(ultima.end + 3.2) } : {}),
    labels: [],
    stat: { value: "", unit: "", caption: "" },
    endCard: conCierre ? cierre : { tagline: "", cta: "", fine: "", logo: false },
    music: { src: "audio/musica-suave.wav", volume: 0.5 },
  };
  return {
    ok: errores.length === 0,
    errores,
    avisos: orig.avisos,
    srt,
    cues: cues.length,
    titulo: datos.titulo ?? "",
    frases: cues.map((c, i) => ({ texto: c.text, segundos: r2(c.end - c.start), motivo: frases[i]?.motivo, objeto: frases[i]?.objeto, widget: frases[i]?.widget, descripcion: frases[i]?.descripcion ?? "" })),
    json,
  };
};

// Con el catálogo del café, Claude elige escena, objeto y widget de cada frase (respaldo si aún no hay
// ilustración). Sin él, cada frase se ilustra sola: el motivo "ilustracion" deja el fondo neutro mientras tanto.
const catalogo = (perfil) =>
  perfil.catalogoCafe
    ? `Escenas disponibles (usa solo estos nombres exactos):
${ESCENA_NAMES.join(", ")}

Objetos disponibles para la escena (usa solo estos nombres exactos, o deja "objeto" vacío):
${OBJETO_NAMES.join(", ")}

Widget opcional, que aparece debajo de la escena. Usa uno de estos formatos o null:
- {"tipo": "pildora", "texto": "<texto corto>"}
- {"tipo": "medidor", "etiqueta": "<etiqueta corta>", "de": <número entre 0 y 1>, "a": <número entre 0 y 1>}
- {"tipo": "reloj", "desde": <hora 0-23>, "hasta": <hora 0-23>}
`
    : 'Cada frase tendrá su propia ilustración: en "motivo" escribe siempre "ilustracion", deja "objeto" vacío y "widget" en null.\n';
const reglasCatalogo = (perfil) =>
  perfil.catalogoCafe
    ? `- Elige la escena y el objeto que mejor muestren lo que dice cada frase, guiándote por el campo "Visual" de la ficha.
- Dos frases seguidas no pueden tener la misma escena y objeto.
- Cada escena se usa como máximo 2 veces en un guion de hasta 10 frases, y 3 veces en uno más largo. En guiones largos, alterna las escenas con los demás motivos del catálogo.
- De las frases que usan escenas, al menos el 60 % deben ser escenas distintas (por ejemplo, 6 escenas distintas en 9 frases).
`
    : "";

/** Prompt del guion para una idea, con el perfil de marca aplicado. */
export const promptGuion = (idea, perfil = leerPerfil()) =>
  aplicarPerfil(
    fs
      .readFileSync(PROMPT, "utf8")
      .replace("{{IDEA}}", () => String(idea).trim())
      .replace("{{CATALOGO}}", () => catalogo(perfil))
      .replace("{{REGLAS_CATALOGO}}", () => reglasCatalogo(perfil)),
    perfil,
  );

/** Pide a Claude Code el guion de una idea. No escribe nada. */
export const generarGuion = async (idea, { onLine, excluir, perfil = leerPerfil() } = {}) => {
  if (!String(idea ?? "").trim()) throw new Error("Falta la idea del video");
  const { code, stdout } = await pedirAClaude(promptGuion(idea, perfil), { tarea: "guion", onLine });
  if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
  return interpretarGuion(stdout, { excluir, perfil });
};
