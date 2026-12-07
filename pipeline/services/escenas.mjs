import fs from "node:fs";
import { PROMPT_ESCENAS, PROMPT_REGLAS_ESCENA } from "../utils/paths.mjs";
import { guardarReel, leerGuion, leerReel } from "../repository/reels.mjs";
import { parseFrasesSrt } from "../helpers/srt.mjs";
import { correr } from "../utils/proceso.mjs";
import { MIN_PALABRAS_ESCENA, palabras } from "../validators/escena.mjs";
import { revisarVariedad } from "../validators/variedad.mjs";
import { MOTIVO_NAMES } from "../helpers/catalogo.mjs";

/** Motivo vigente en la frase n: el suyo o el de la última frase anterior que tenga uno. */
const motivoEn = (motivos, n) => motivos.filter((m) => m.cue <= n).sort((a, b) => b.cue - a.cue)[0];

/**
 * Fija la descripción de la frase n en los motivos. Si la frase no tiene entrada (usa el motivo de la
 * anterior), se crea una: con el motivo de la anterior si las reglas de variedad lo permiten, o con el
 * primero del catálogo que no repita escena.
 */
export const conDescripcion = (motivos, n, descripcion) => {
  const ordenar = (l) => l.sort((a, b) => a.cue - b.cue);
  const i = motivos.findIndex((m) => m.cue === n);
  if (i >= 0) return ordenar(motivos.map((m, k) => (k === i ? { ...m, descripcion } : m)));
  const anterior = motivoEn(motivos, n);
  const candidatos = [anterior?.motivo, "origen", ...MOTIVO_NAMES].filter(Boolean);
  const errores = (l) => revisarVariedad(l.map((m) => ({ motivo: m.motivo, objeto: m.objeto }))).length;
  const base = errores(ordenar(motivos.slice()));
  for (const motivo of candidatos) {
    const lista = ordenar([...motivos, { cue: n, motivo, descripcion }]);
    if (errores(lista) <= base) return lista;
  }
  return ordenar([...motivos, { cue: n, motivo: "origen", descripcion }]);
};


export const armarPromptEscenas = (slug, n) => {
  const frases = parseFrasesSrt(leerGuion(slug));
  const reel = leerReel(slug);
  const motivos = reel.motivos ?? [];
  const lista = frases
    .map((texto, k) => {
      const m = motivoEn(motivos, k + 1);
      const propia = motivos.find((x) => x.cue === k + 1);
      return `${k + 1}. "${texto}"\n   motivo: ${m?.motivo ?? "-"}${m?.objeto ? ` / ${m.objeto}` : ""}\n   descripción actual: ${propia?.descripcion?.trim() || "(vacía)"}`;
    })
    .join("\n");
  const tarea = n
    ? `TAREA: describe SOLO la escena de la frase ${n}. Lee las demás para mantener la continuidad de lugar y luz, pero responde con un solo elemento.`
    : `TAREA: describe la escena de TODAS las frases, de la 1 a la ${frases.length}, manteniendo la continuidad entre ellas.`;
  const prompt = fs
    .readFileSync(PROMPT_ESCENAS, "utf8")
    .replace("{{IDEA}}", () => reel.idea?.trim() || "(sin idea escrita; guíate por las frases)")
    .replace("{{FRASES}}", () => lista)
    .replace("{{REGLAS_ESCENA}}", () => fs.readFileSync(PROMPT_REGLAS_ESCENA, "utf8").trim())
    .replace("{{TAREA}}", () => tarea);
  return { prompt, total: frases.length };
};

/** Lee la respuesta de Claude: [{ n, descripcion }] o errores. */
export const interpretarEscenas = (texto, { total, n }) => {
  const ini = texto.indexOf("{"), fin = texto.lastIndexOf("}");
  let escenas;
  try {
    escenas = JSON.parse(texto.slice(ini, fin + 1)).escenas;
  } catch {
    return { escenas: [], errores: ["La respuesta no es JSON válido"] };
  }
  if (!Array.isArray(escenas)) return { escenas: [], errores: ['Falta la lista "escenas"'] };
  const esperadas = n ? [n] : Array.from({ length: total }, (_, k) => k + 1);
  const errores = [];
  for (const e of esperadas) {
    const d = escenas.find((x) => x?.n === e)?.descripcion;
    if (!d) errores.push(`Falta la escena de la frase ${e}`);
    else if (palabras(d) < MIN_PALABRAS_ESCENA) errores.push(`La escena ${e} tiene ${palabras(d)} palabras; deben ser al menos ${MIN_PALABRAS_ESCENA}`);
  }
  return { escenas: escenas.filter((x) => esperadas.includes(x?.n)).map((x) => ({ n: x.n, descripcion: String(x.descripcion).trim() })), errores };
};

/** Describe con Claude Code la escena de la frase n, o de todas, y la guarda en reel.json. */
export const describirEscenas = async (slug, { n, onLine = () => {} } = {}) => {
  const { prompt, total } = armarPromptEscenas(slug, n);
  if (n && (n < 1 || n > total)) throw new Error(`El guion no tiene la frase ${n}`);
  let errores = [];
  for (let intento = 1; intento <= 2; intento++) {
    onLine(n ? `… describiendo la escena de la frase ${n}` : `… describiendo las ${total} escenas`);
    const { code, stdout } = await correr("claude", ["-p", prompt], { onLine: () => {} });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const r = interpretarEscenas(stdout, { total, n });
    errores = r.errores;
    if (!errores.length) {
      // se relee justo antes de guardar, para no pisar cambios hechos mientras Claude respondía
      const reel = leerReel(slug);
      let motivos = reel.motivos ?? [];
      for (const e of r.escenas) {
        motivos = conDescripcion(motivos, e.n, e.descripcion);
        onLine(`✓ frase ${e.n}: ${e.descripcion}`);
      }
      guardarReel(slug, { ...reel, motivos });
      return { total: r.escenas.length };
    }
    onLine(`… intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudieron describir las escenas:\n${errores.join("\n")}`);
};
