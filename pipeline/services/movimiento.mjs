import { PROMPT_MOVIMIENTO, REELS, ROOT } from "../utils/paths.mjs";
import { leerReel } from "../repository/reels.mjs";
import { cuesDe } from "../helpers/srt.mjs";
import { correr } from "../utils/proceso.mjs";
import { revisarMovimientoCodigo } from "../validators/movimiento.mjs";
import { sincronizar } from "../repository/registro.mjs";
import { PARALELO, enParalelo } from "../utils/paralelo.mjs";
import fs from "node:fs";
import path from "node:path";

export const dirMovimiento = (slug) => path.join(REELS, slug, "movimiento");

/** Número del SVG de la frase n: el que dice su motivo en reel.json (el que usa la composición). Si no hay motivo, el mismo número. */
export const svgDeFrase = (slug, n) => {
  const m = (leerReel(slug).motivos ?? []).find((x) => x.cue === n);
  return m?.ilustracion?.match(/escenas\/(\d+)\.svg$/)?.[1] ?? String(n).padStart(2, "0");
};

/** Ids de objetos nombrados (obj-…) en el SVG de la frase n. */
export const idsDe = (slug, n) => {
  const svg = fs.readFileSync(path.join(ROOT, "public", slug, "escenas", `${svgDeFrase(slug, n)}.svg`), "utf8");
  return [...svg.matchAll(/<g\b[^>]*\bid="(obj-[a-z0-9-]+)"/g)].map((m) => m[1]);
};

/** Quita la cerca de markdown si el modelo la puso. */
export const sinCercas = (texto) => texto.trim().replace(/^```[a-zA-Z]*\s*\n?/, "").replace(/\n?```$/, "").trim();

/** Tipo de cada objeto (obj-…) en el SVG de la frase n: { "obj-cabra-1": "animal", … }. */
export const tiposDe = (slug, n) => {
  const svg = fs.readFileSync(path.join(ROOT, "public", slug, "escenas", `${svgDeFrase(slug, n)}.svg`), "utf8");
  const tipos = {};
  for (const m of svg.matchAll(/<g\b[^>]*\bid="(obj-[a-z0-9-]+)"[^>]*>/g)) tipos[m[1]] = /\bdata-tipo="([a-z]+)"/.exec(m[0])?.[1];
  return tipos;
};

/** Pide a Claude Code el movimiento de la frase n como código y lo guarda en reels/<slug>/movimiento/NN.ts. Reintenta hasta tres veces. */
export const moverFrase = async (slug, n, { onLine = () => {}, indicacion = "" } = {}) => {
  const cue = cuesDe(slug)[n - 1];
  if (!cue) throw new Error(`El guion no tiene la frase ${n}`);
  const duracion = cue.end - cue.start;
  const ids = idsDe(slug, n);
  if (!ids.length) throw new Error(`La ilustración ${n} no tiene objetos nombrados (obj-…). Regenérala primero.`);
  const tipos = tiposDe(slug, n);
  const plantilla = fs
    .readFileSync(PROMPT_MOVIMIENTO, "utf8")
    .replaceAll("{{NUMERO}}", String(n))
    .replaceAll("{{DURACION}}", duracion.toFixed(1))
    .replaceAll("{{FRASE}}", cue.text)
    .replaceAll("{{IDS}}", ids.map((i) => `- ${i} (${tipos[i] ?? "objeto"})`).join("\n"))
    .replaceAll("{{INDICACION}}", indicacion ? `INDICACIÓN DEL EQUIPO (obligatoria): ${indicacion}` : "");
  let errores = [];
  for (let intento = 1; intento <= 3; intento++) {
    const { code, stdout } = await correr("claude", ["-p", plantilla], { onLine });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const codigo = sinCercas(stdout);
    errores = revisarMovimientoCodigo(codigo, ids, duracion, tipos);
    if (!errores.length) {
      fs.mkdirSync(dirMovimiento(slug), { recursive: true });
      fs.writeFileSync(path.join(dirMovimiento(slug), `${svgDeFrase(slug, n)}.ts`), codigo + "\n");
      sincronizar();
      return { n, lineas: codigo.split("\n").length };
    }
    onLine(`… frase ${n}, intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudo generar el movimiento de la frase ${n}:\n${errores.join("\n")}`);
};

/** Genera el movimiento de todas las frases con ilustración. */
export const moverTodas = async (slug, { onLine = () => {} } = {}) => {
  const total = cuesDe(slug).length;
  const fallos = [];
  const numeros = Array.from({ length: total }, (_, k) => k + 1);
  await enParalelo(numeros, PARALELO, async (n) => {
    try {
      await moverFrase(slug, n, { onLine: (l) => onLine(`[${n}] ${l}`) });
      onLine(`✓ frase ${n} de ${total}`);
    } catch (e) {
      fallos.push(e.message);
      onLine(`✗ frase ${n}: ${e.message}`);
    }
  });
  if (fallos.length) throw new Error(`${fallos.length} frase(s) sin movimiento`);
  return { total };
};
