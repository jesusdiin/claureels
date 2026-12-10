import fs from "node:fs";
import path from "node:path";
import { PROMPT_PORTADA, ROOT } from "../utils/paths.mjs";
import { guardarReel, leerGuion, leerReel } from "../repository/reels.mjs";
import { sincronizar } from "../repository/registro.mjs";
import { parseFrasesSrt } from "../helpers/srt.mjs";
import { pascal } from "../helpers/nombres.mjs";
import { pedirAClaude } from "../utils/claude.mjs";
import { correr } from "../utils/proceso.mjs";
import { palabrasProhibidasDe } from "../validators/tono.mjs";
import { aplicarPerfil, esOrganico } from "../helpers/perfil-prompt.mjs";
import { leerPerfil, perfilDe } from "../repository/perfiles.mjs";
import { nombraPersonas, palabras } from "../validators/escena.mjs";
import { textoEscena } from "./escenas.mjs";
import { dibujarSvg } from "./ilustracion.mjs";

/**
 * Portada del Reel: una imagen vertical (1080×1920) para la miniatura. Claude escribe el título y la escena
 * a partir del guion, la dibuja como las escenas, y Remotion la compone con el título y el logo
 * (composición <Pascal>Portada, src/template/Portada.tsx) en out/portada-<slug>.png.
 */

export const MIN_PALABRAS_TITULO = 2;
export const MAX_PALABRAS_TITULO = 6;
const CAMPOS = ["titulo", "protagonista", "accion", "entorno", "luz", "encuadre"];

export const archivoPortada = (slug) => path.join(ROOT, "out", `portada-${slug}.png`);

/** Errores del título de portada (vacío, largo, palabras prohibidas del perfil). */
export const revisarTituloPortada = (titulo, perfil = leerPerfil()) => {
  const t = String(titulo ?? "").trim();
  const n = palabras(t);
  const errores = [];
  if (n < MIN_PALABRAS_TITULO || n > MAX_PALABRAS_TITULO) errores.push(`el título tiene ${n} palabras; deben ser de ${MIN_PALABRAS_TITULO} a ${MAX_PALABRAS_TITULO}`);
  const venta = palabrasProhibidasDe(perfil)?.exec(t);
  if (venta) errores.push(`el título usa "${venta[0]}", ${esOrganico(perfil) ? "que suena a venta" : "que está entre las palabras prohibidas del perfil"}`);
  return errores;
};

/** Lee la respuesta de Claude: la portada o los errores. */
export const interpretarPortada = (texto, perfil = leerPerfil()) => {
  let p;
  try {
    p = JSON.parse(texto.slice(texto.indexOf("{"), texto.lastIndexOf("}") + 1));
  } catch {
    return { errores: ["la respuesta no es JSON válido"] };
  }
  const errores = [];
  const faltan = CAMPOS.filter((c) => !String(p?.[c] ?? "").trim());
  if (faltan.length) errores.push(`faltan ${faltan.join(", ")}`);
  errores.push(...revisarTituloPortada(p.titulo, perfil));
  const personajes = Array.isArray(p.personajes) ? p.personajes.map((x) => String(x ?? "").trim()).filter(Boolean) : [];
  if (!personajes.length && nombraPersonas(`${p.protagonista} ${p.accion}`)) errores.push('la escena muestra personas: "personajes" no puede ir vacío');
  return {
    errores,
    portada: {
      titulo: String(p.titulo ?? "").trim(),
      protagonista: String(p.protagonista ?? "").trim(),
      personajes,
      descripcion: textoEscena({ ...p, personajes }),
    },
  };
};

/** Pide a Claude el título y la escena de la portada; reintenta una vez con los errores. */
export const idearPortada = async (slug, { onLine = () => {} } = {}) => {
  const reel = leerReel(slug);
  const frases = parseFrasesSrt(leerGuion(slug))
    .map((t, k) => {
      const d = (reel.motivos ?? []).find((m) => m.cue === k + 1)?.descripcion?.trim();
      return `${k + 1}. "${t}"${d ? `\n   escena: ${d}` : ""}`;
    })
    .join("\n");
  const perfil = perfilDe(slug);
  const base = aplicarPerfil(
    fs
      .readFileSync(PROMPT_PORTADA, "utf8")
      .replace("{{IDEA}}", () => reel.idea?.trim() || "(sin idea escrita; guíate por el guion)")
      .replace("{{FRASES}}", () => frases),
    perfil,
  );
  let errores = [];
  for (let intento = 1; intento <= 2; intento++) {
    onLine(`… portada: pensando el título y la escena${intento > 1 ? ` (intento ${intento})` : ""}`);
    const correccion = errores.length ? `Tu respuesta anterior no pasó la revisión. Corrige esto:\n- ${errores.join("\n- ")}` : "";
    const { code, stdout } = await pedirAClaude(base.replace("{{CORRECCION}}", () => correccion), { tarea: "portada" });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const r = interpretarPortada(stdout, perfil);
    if (!r.errores.length) {
      onLine(`✓ portada: "${r.portada.titulo}" · ${r.portada.protagonista}`);
      return r.portada;
    }
    errores = r.errores;
    onLine(`… portada, intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudo idear la portada:\n${errores.join("\n")}`);
};

/** Composición de la ilustración de portada: arriba va el título. */
export const COMPOSICION_PORTADA =
  "es la PORTADA del video y se verá como miniatura pequeña. La zona superior (y=0 a 700) queda despejada, con un fondo sencillo y oscuro o liso, porque ahí va el título en letras grandes. El protagonista va grande y con mucho contraste entre y≈750 y y≈1700, como una sola idea clara que se entienda de un vistazo. La franja inferior (y≈1700 a 1920) es primer plano con algo de detalle, sin elementos importantes porque ahí va el logo.";

/** Dibuja el SVG de la portada y lo guarda en public/<slug>/portada.svg. */
export const ilustrarPortada = async (slug, portada, { onLine = () => {} } = {}) => {
  const reel = leerReel(slug);
  const svg = await dibujarSvg(
    {
      frase: portada.titulo,
      protagonista: portada.protagonista,
      personajes: portada.personajes,
      escena: portada.descripcion,
      idea: reel.idea,
      numero: "portada",
      composicion: COMPOSICION_PORTADA,
      etiqueta: "portada",
      perfil: perfilDe(slug),
    },
    { onLine },
  );
  const dir = path.join(ROOT, "public", slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "portada.svg"), svg + "\n");
  return `${slug}/portada.svg`;
};

/** Compone la portada (ilustración + título + logo) con Remotion en out/portada-<slug>.png. */
export const componerPortada = async (slug, { onLine = () => {} } = {}) => {
  const portada = leerReel(slug).portada;
  if (!portada?.ilustracion || !fs.existsSync(path.join(ROOT, "public", portada.ilustracion))) {
    throw new Error("La portada todavía no tiene ilustración. Genérala con Claude primero.");
  }
  sincronizar();
  onLine("… portada: componiendo la imagen");
  const salida = path.relative(ROOT, archivoPortada(slug));
  const { code } = await correr("npx", ["remotion", "still", "src/index.ts", `${pascal(slug)}Portada`, salida, "--frame=0"], { onLine });
  if (code !== 0) throw new Error(`remotion still terminó con código ${code}`);
  onLine(`✓ portada lista: ${salida}`);
  return salida;
};

/**
 * Genera la portada completa (título y escena con Claude, dibujo y composición). Con `soloTexto`, solo
 * la vuelve a componer con el título guardado en reel.json, sin llamar a Claude.
 */
export const generarPortada = async (slug, { onLine = () => {}, soloTexto = false } = {}) => {
  if (soloTexto) return { archivo: await componerPortada(slug, { onLine }) };
  const idea = await idearPortada(slug, { onLine });
  const ilustracion = await ilustrarPortada(slug, idea, { onLine });
  // se relee antes de guardar para no pisar cambios hechos mientras Claude respondía
  const reel = leerReel(slug);
  guardarReel(slug, { ...reel, portada: { ...idea, ilustracion } });
  return { titulo: idea.titulo, archivo: await componerPortada(slug, { onLine }) };
};
