import fs from "node:fs";
import { ESCENA_NAMES, MOTIVO_NAMES, OBJETO_NAMES } from "../helpers/catalogo.mjs";
import { validarWidget } from "../validators/widget.mjs";
import { r2 } from "../helpers/numeros.mjs";
import { revisarTono } from "../validators/tono.mjs";
import { revisarOriginalidad } from "../validators/originalidad.mjs";
import { revisarVariedad } from "../validators/variedad.mjs";
import { srtTime } from "../helpers/srt.mjs";
import { MAX_FRASES, MAX_SEG, MIN_FRASES, MIN_SEG } from "../helpers/duracion.mjs";
import { PROMPT, PROMPT_REGLAS_ESCENA } from "../utils/paths.mjs";
import { avisosDescripcion } from "../validators/escena.mjs";
import { correr } from "../utils/proceso.mjs";
export const interpretarGuion = (texto, { excluir } = {}) => {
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
  errores.push(...revisarTono([datos.titulo, ...frases.map((f) => f?.texto)]));
  const orig = revisarOriginalidad(frases.map((f) => f?.texto), excluir);
  const avisosEscena = avisosDescripcion(frases.map((f) => f?.descripcion));
  errores.push(...orig.bloqueos);
  errores.push(...revisarVariedad(frases.map((f) => ({ motivo: f?.motivo, objeto: f?.objeto }))));

  const srt = cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n");
  const ultima = cues[cues.length - 1];
  const json = {
    escena: "motivos",
    motivos: frases.map((f, i) => ({ cue: i + 1, motivo: f?.motivo, objeto: f?.objeto, widget: f?.widget, descripcion: f?.descripcion ?? "" })),
    recording: { kind: "none" },
    phoneIn: { cue: 1, offset: 0 },
    statAt: { cue: cues.length, offset: 0 },
    endAt: { cue: cues.length, offset: r2(ultima.end - ultima.start) + 0.4 },
    labels: [],
    stat: { value: "", unit: "", caption: "" },
    endCard: { tagline: "", cta: "", fine: "", logo: false },
    music: { src: "audio/musica-suave.wav", volume: 0.5 },
  };
  return {
    ok: errores.length === 0,
    errores,
    avisos: [...orig.avisos, ...avisosEscena],
    srt,
    cues: cues.length,
    titulo: datos.titulo ?? "",
    frases: cues.map((c, i) => ({ texto: c.text, segundos: r2(c.end - c.start), motivo: frases[i]?.motivo, objeto: frases[i]?.objeto, widget: frases[i]?.widget, descripcion: frases[i]?.descripcion ?? "" })),
    json,
  };
};

/** Pide a Claude Code el guion de una idea. No escribe nada. */
export const generarGuion = async (idea, { onLine, excluir } = {}) => {
  if (!String(idea ?? "").trim()) throw new Error("Falta la idea del video");
  const plantilla = fs
    .readFileSync(PROMPT, "utf8")
    .replace("{{IDEA}}", String(idea).trim())
    .replace("{{ESCENAS}}", ESCENA_NAMES.join(", "))
    .replace("{{OBJETOS}}", OBJETO_NAMES.join(", "))
    .replace("{{REGLAS_ESCENA}}", fs.readFileSync(PROMPT_REGLAS_ESCENA, "utf8").trim());
  const { code, stdout } = await correr("claude", ["-p", plantilla], { onLine });
  if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
  return interpretarGuion(stdout, { excluir });
};
