import type { Cue } from "./types";

const toSec = (t: string) => {
  const [hms, ms] = t.trim().split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s + Number(ms) / 1000;
};

/** Convierte el texto de un .srt en cues. */
export const parseSrt = (srt: string): Cue[] =>
  srt
    .replace(/\r/g, "")
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split("\n");
      const timeIdx = lines.findIndex((l) => l.includes("-->"));
      const [a, b] = lines[timeIdx].split("-->");
      return { start: toSec(a), end: toSec(b), text: lines.slice(timeIdx + 1).join(" ").trim() };
    });

export type Word = { text: string; start: number; end: number };

/**
 * Reparte el tiempo de cada cue entre sus palabras según su número de sílabas aprox.
 * (vocales). Si generas la voz con timestamps por palabra, sustituye esto por esos tiempos.
 */
export const wordsOf = (cue: Cue): Word[] => {
  const parts = cue.text.split(/\s+/).filter(Boolean);
  const weight = (w: string) => Math.max(1, (w.match(/[aeiouáéíóúü]+/gi) || []).length) + (/[.,…]$/.test(w) ? 0.8 : 0);
  const total = parts.reduce((s, p) => s + weight(p), 0);
  const span = (cue.end - cue.start) * 0.88; // deja aire al final de la frase
  let t = cue.start;
  return parts.map((p) => {
    const d = (weight(p) / total) * span;
    const w = { text: p, start: t, end: t + d };
    t += d;
    return w;
  });
};

const fmtTime = (s: number) => {
  const ms = Math.round(s * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};

/** Convierte cues en texto .srt (inverso de parseSrt). */
export const stringifySrt = (cues: Cue[]): string =>
  cues.map((c, i) => `${i + 1}\n${fmtTime(c.start)} --> ${fmtTime(c.end)}\n${c.text}\n`).join("\n");
