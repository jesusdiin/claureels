import fs from "node:fs";
import { PROMPT_ESCENAS, PROMPT_REGLAS_ESCENA } from "../utils/paths.mjs";
import { guardarReel, leerGuion, leerReel } from "../repository/reels.mjs";
import { parseFrasesSrt } from "../helpers/srt.mjs";
import { pedirAClaude } from "../utils/claude.mjs";
import { MIN_PALABRAS_ESCENA, nombraPersonas, palabras } from "../validators/escena.mjs";
import { revisarVariedad } from "../validators/variedad.mjs";
import { MOTIVO_NAMES } from "../helpers/catalogo.mjs";
import { PARALELO, enParalelo } from "../utils/paralelo.mjs";
import { aplicarPerfil } from "../helpers/perfil-prompt.mjs";
import { perfilDe } from "../repository/perfiles.mjs";

/** Motivo vigente en la frase n: el suyo o el de la última frase anterior que tenga uno. */
const motivoEn = (motivos, n) => motivos.filter((m) => m.cue <= n).sort((a, b) => b.cue - a.cue)[0];

/**
 * Fija la descripción de la frase n en los motivos. Si la frase no tiene entrada (usa el motivo de la
 * anterior), se crea una: con el motivo de la anterior si las reglas de variedad lo permiten, o con el
 * primero del catálogo que no repita escena.
 */
export const conDescripcion = (motivos, n, descripcion, extra = {}) => {
  const ordenar = (l) => l.sort((a, b) => a.cue - b.cue);
  const i = motivos.findIndex((m) => m.cue === n);
  if (i >= 0) return ordenar(motivos.map((m, k) => (k === i ? { ...m, ...extra, descripcion } : m)));
  const anterior = motivoEn(motivos, n);
  const candidatos = [anterior?.motivo, "origen", ...MOTIVO_NAMES].filter(Boolean);
  const errores = (l) => revisarVariedad(l.map((m) => ({ motivo: m.motivo, objeto: m.objeto }))).length;
  const base = errores(ordenar(motivos.slice()));
  for (const motivo of candidatos) {
    const lista = ordenar([...motivos, { cue: n, motivo, ...extra, descripcion }]);
    if (errores(lista) <= base) return lista;
  }
  return ordenar([...motivos, { cue: n, motivo: "origen", ...extra, descripcion }]);
};


/** Frases que se describen en una misma llamada; las tandas corren en paralelo. */
export const TANDA_ESCENAS = 6;
const CAMPOS = ["protagonista", "accion", "entorno", "luz", "encuadre", "cambio"];

const listaPersonajes = (e) => (Array.isArray(e?.personajes) ? e.personajes.map((p) => String(p ?? "").trim()).filter(Boolean) : []);

/** Texto de la escena que lee el ilustrador, armado con los campos. */
export const textoEscena = (e) => [e.accion, e.entorno, e.luz, e.encuadre ? `Encuadre: ${e.encuadre}.` : "", listaPersonajes(e).length ? `Personajes: ${listaPersonajes(e).join("; ")}.` : ""].map((x) => String(x ?? "").trim()).filter(Boolean).join(" ");

/** `numeros`: las frases que se piden en esta llamada (todas ven el guion completo). */
export const armarPromptEscenas = (slug, numeros) => {
  const frases = parseFrasesSrt(leerGuion(slug));
  const reel = leerReel(slug);
  const motivos = reel.motivos ?? [];
  const lista = frases
    .map((texto, k) => {
      const m = motivoEn(motivos, k + 1);
      const propia = motivos.find((x) => x.cue === k + 1);
      const personas = nombraPersonas(texto) ? "\n   ⚑ nombra personas: \"personajes\" obligatorio (2 o 3 figuras si es un grupo) y son el protagonista" : "";
      return `${k + 1}. "${texto}"${personas}\n   motivo: ${m?.motivo ?? "-"}${m?.objeto ? ` / ${m.objeto}` : ""}\n   descripción actual: ${propia?.descripcion?.trim() || "(vacía)"}`;
    })
    .join("\n");
  const pide = numeros ?? frases.map((_, k) => k + 1);
  const tarea =
    pide.length === 1
      ? `TAREA: describe SOLO la escena de la frase ${pide[0]}. Lee las demás para mantener la continuidad y no repetir la escena de al lado, pero responde con un solo elemento.`
      : `TAREA: describe las escenas de las frases ${pide[0]} a ${pide[pide.length - 1]}, una por frase. Lee el guion completo para mantener la continuidad y no repetir escenas seguidas.`;
  const prompt = aplicarPerfil(
    fs
    .readFileSync(PROMPT_ESCENAS, "utf8")
    .replace("{{IDEA}}", () => reel.idea?.trim() || "(sin idea escrita; guíate por las frases)")
    .replace("{{FRASES}}", () => lista)
    .replace("{{REGLAS_ESCENA}}", () => fs.readFileSync(PROMPT_REGLAS_ESCENA, "utf8").trim())
    .replace("{{TAREA}}", () => tarea),
    perfilDe(slug),
  );
  return { prompt, total: frases.length };
};

/**
 * Lee la respuesta de Claude: escenas con sus campos y el texto armado, o errores. `frases` (todas, en orden)
 * sirve para exigir personajes cuando la frase nombra personas.
 */
export const interpretarEscenas = (texto, numeros, frases = []) => {
  const ini = texto.indexOf("{"), fin = texto.lastIndexOf("}");
  let escenas;
  try {
    escenas = JSON.parse(texto.slice(ini, fin + 1)).escenas;
  } catch {
    return { escenas: [], errores: ["La respuesta no es JSON válido"] };
  }
  if (!Array.isArray(escenas)) return { escenas: [], errores: ['Falta la lista "escenas"'] };
  const errores = [];
  const listas = [];
  for (const n of numeros) {
    const e = escenas.find((x) => x?.n === n);
    if (!e) {
      errores.push(`Falta la escena de la frase ${n}`);
      continue;
    }
    const faltan = CAMPOS.filter((c) => !String(e[c] ?? "").trim());
    if (faltan.length) errores.push(`Escena ${n}: faltan ${faltan.join(", ")}`);
    const descripcion = textoEscena(e);
    if (palabras(descripcion) < MIN_PALABRAS_ESCENA) errores.push(`La escena ${n} tiene ${palabras(descripcion)} palabras; deben ser al menos ${MIN_PALABRAS_ESCENA}`);
    const personajes = listaPersonajes(e);
    if (!personajes.length && nombraPersonas(frases[n - 1])) errores.push(`La frase ${n} nombra personas: "personajes" no puede ir vacío y deben ser el protagonista`);
    listas.push({ n, protagonista: String(e.protagonista ?? "").trim(), encuadre: String(e.encuadre ?? "").trim(), personajes, descripcion });
  }
  return { escenas: listas, errores };
};

const tipoDePlano = (encuadre) => /general|medio|detalle/i.exec(encuadre ?? "")?.[0].toLowerCase() ?? encuadre;

/** Avisos: dos frases seguidas con el mismo protagonista y el mismo plano. */
export const avisosRepeticion = (motivos) => {
  const orden = motivos.filter((m) => m.protagonista).sort((a, b) => a.cue - b.cue);
  return orden.flatMap((m, i) => {
    const prev = orden[i - 1];
    return prev && prev.cue === m.cue - 1 && prev.protagonista.toLowerCase() === m.protagonista.toLowerCase() && tipoDePlano(prev.encuadre) === tipoDePlano(m.encuadre)
      ? [`Frases ${prev.cue} y ${m.cue}: mismo protagonista (${m.protagonista}) y mismo plano; redescribe una para que no se repita la imagen`]
      : [];
  });
};

/** Pide a Claude las escenas de `numeros`; reintenta una vez. */
const pedirTanda = async (slug, numeros, onLine) => {
  const { prompt } = armarPromptEscenas(slug, numeros);
  let errores = [];
  for (let intento = 1; intento <= 2; intento++) {
    // en el reintento, Claude ve qué falló
    const pedido = errores.length ? `${prompt}\n\nTu respuesta anterior no pasó la revisión. Corrige esto y responde de nuevo completa:\n- ${errores.join("\n- ")}` : prompt;
    const { code, stdout } = await pedirAClaude(pedido, { tarea: "escenas" });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const r = interpretarEscenas(stdout, numeros, parseFrasesSrt(leerGuion(slug)));
    if (!r.errores.length) return r.escenas;
    errores = r.errores;
    onLine(`… frases ${numeros[0]}–${numeros[numeros.length - 1]}, intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudieron describir las frases ${numeros.join(", ")}:\n${errores.join("\n")}`);
};

/** Describe con Claude la escena de la frase n, o de todas (en tandas paralelas), y la guarda en reel.json. */
export const describirEscenas = async (slug, { n, onLine = () => {} } = {}) => {
  const total = parseFrasesSrt(leerGuion(slug)).length;
  if (n && (n < 1 || n > total)) throw new Error(`El guion no tiene la frase ${n}`);
  const todas = n ? [n] : Array.from({ length: total }, (_, k) => k + 1);
  const tandas = [];
  for (let k = 0; k < todas.length; k += TANDA_ESCENAS) tandas.push(todas.slice(k, k + TANDA_ESCENAS));
  onLine(n ? `… describiendo la escena de la frase ${n}` : `… describiendo ${total} escenas en ${tandas.length} tanda(s)`);

  const resultado = [];
  const fallos = [];
  await enParalelo(tandas, PARALELO, async (tanda, carril) => {
    // con varias tandas, cada una escribe en su columna del log (@carril)
    const linea = tandas.length > 1 ? (l) => onLine(`@${carril} ${l}`) : onLine;
    linea(`… frases ${tanda[0]}–${tanda[tanda.length - 1]}: describiendo`);
    try {
      const escenas = await pedirTanda(slug, tanda, linea);
      resultado.push(...escenas.map((e) => ({ ...e, linea })));
    } catch (e) {
      fallos.push(e.message);
      linea(`✗ ${e.message.split("\n")[0]}`);
    }
  });

  // se relee justo antes de guardar, para no pisar cambios hechos mientras Claude respondía
  const reel = leerReel(slug);
  let motivos = reel.motivos ?? [];
  for (const e of resultado.sort((a, b) => a.n - b.n)) {
    motivos = conDescripcion(motivos, e.n, e.descripcion, { protagonista: e.protagonista, encuadre: e.encuadre, personajes: e.personajes });
    e.linea(`✓ frase ${e.n} · ${e.protagonista}${e.personajes.length ? ` (${e.personajes.length} personaje${e.personajes.length > 1 ? "s" : ""})` : ""}: ${e.descripcion}`);
  }
  if (resultado.length) guardarReel(slug, { ...reel, motivos });
  for (const a of avisosRepeticion(motivos)) onLine(`⚠ ${a}`);
  if (fallos.length) throw new Error(`${fallos.length} tanda(s) sin describir:\n${fallos.join("\n")}`);
  return { total: resultado.length };
};
