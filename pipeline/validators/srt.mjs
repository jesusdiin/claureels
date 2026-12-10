import { toSec } from "../helpers/srt.mjs";
import { revisarTono } from "./tono.mjs";
import { MAX_FRASES, MAX_SEG, MIN_FRASES_SRT } from "../helpers/duracion.mjs";
/** Estructura, tiempos y duración del guion; el tono, con las palabras prohibidas del perfil. */
export const validarSrt = (srt, perfil) => {
  const errores = [];
  const bloques = srt.replace(/\r/g, "").trim().split(/\n\s*\n/);
  const cues = [];
  bloques.forEach((b, i) => {
    const l = b.split("\n");
    const ti = l.findIndex((x) => x.includes("-->"));
    if (ti < 0) return errores.push(`Bloque ${i + 1}: falta la línea de tiempo "hh:mm:ss,mmm --> hh:mm:ss,mmm"`);
    const [a, z] = l[ti].split("-->");
    const start = toSec(a), end = toSec(z);
    if (Number.isNaN(start) || Number.isNaN(end)) errores.push(`Bloque ${i + 1}: formato de tiempo inválido`);
    else if (end <= start) errores.push(`Frase ${i + 1}: termina antes de empezar`);
    if (!l.slice(ti + 1).join(" ").trim()) errores.push(`Frase ${i + 1}: sin texto`);
    cues.push({ start, end, text: l.slice(ti + 1).join(" ").trim() });
  });
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].start < cues[i - 1].end) errores.push(`Frase ${i + 1} empieza antes de que termine la ${i}`);
  }
  if (cues.length < MIN_FRASES_SRT || cues.length > MAX_FRASES) errores.push(`Tiene ${cues.length} frases; deben ser entre ${MIN_FRASES_SRT} y ${MAX_FRASES}`);
  const fin = cues.length ? cues[cues.length - 1].end : 0;
  if (fin > MAX_SEG + 1) errores.push(`Dura ${fin.toFixed(1)} s; un Reel debe quedar por debajo de ${MAX_SEG + 1} s`);
  errores.push(...revisarTono(cues.map((c) => c.text), perfil));
  return { ok: errores.length === 0, errores, cues: cues.length };
};
