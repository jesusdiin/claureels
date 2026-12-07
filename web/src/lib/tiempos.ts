import type { Cue } from "../../../src/template/types";

/**
 * Edición de tiempos del guion, sin efectos. Con `mover`, un cambio en una frase recorre todas las
 * siguientes (como en un editor de video); sin él, solo cambia esa frase.
 * Los motivos se identifican por número de frase (`cue`, desde 1) y se renumeran al insertar o quitar.
 */
export const PAUSA = 0.2;
export const DUR_NUEVA = 2.5;
export const DUR_MIN = 0.5;

type ConCue = { cue: number };
export type Edicion<M extends ConCue> = { cues: Cue[]; motivos: M[] };

export const r2 = (n: number) => Math.round(n * 100) / 100;
export const duracion = (c: Cue) => r2(c.end - c.start);

/** Recorre `delta` segundos las frases desde el índice `desde` (incluido). */
const recorrer = (cues: Cue[], desde: number, delta: number) =>
  cues.map((c, k) => (k >= desde ? { ...c, start: r2(c.start + delta), end: r2(c.end + delta) } : c));

export const cambiarDuracion = (cues: Cue[], i: number, dur: number, mover: boolean): Cue[] => {
  const c = cues[i];
  const nueva = r2(Math.max(DUR_MIN, dur));
  const delta = r2(nueva - duracion(c));
  const editadas = cues.map((x, k) => (k === i ? { ...x, end: r2(x.start + nueva) } : x));
  return mover ? recorrer(editadas, i + 1, delta) : editadas;
};

export const cambiarInicio = (cues: Cue[], i: number, inicio: number, mover: boolean): Cue[] => {
  const c = cues[i];
  const delta = r2(Math.max(0, inicio) - c.start);
  if (mover) return recorrer(cues, i, delta);
  return cues.map((x, k) => (k === i ? { ...x, start: r2(x.start + delta), end: r2(x.end + delta) } : x));
};

export const cambiarTexto = (cues: Cue[], i: number, text: string): Cue[] => cues.map((c, k) => (k === i ? { ...c, text } : c));

/** Inserta una frase vacía después del índice `i` (con `i = -1`, al principio). */
export const insertar = <M extends ConCue>({ cues, motivos }: Edicion<M>, i: number, mover: boolean): Edicion<M> => {
  const prev = cues[i];
  const start = prev ? r2(prev.end + PAUSA) : cues.length ? cues[0].start : PAUSA;
  const nueva: Cue = { start, end: r2(start + DUR_NUEVA), text: "" };
  const resto = mover ? recorrer(cues.slice(i + 1), 0, DUR_NUEVA + PAUSA) : cues.slice(i + 1);
  return {
    cues: [...cues.slice(0, i + 1), nueva, ...resto],
    motivos: motivos.map((m) => (m.cue > i + 1 ? { ...m, cue: m.cue + 1 } : m)),
  };
};

export const quitar = <M extends ConCue>({ cues, motivos }: Edicion<M>, i: number, mover: boolean): Edicion<M> => {
  const sig = cues[i + 1];
  // con mover, la siguiente ocupa el lugar de la quitada y las demás la siguen
  const delta = mover && sig ? r2(cues[i].start - sig.start) : 0;
  const sinElla = cues.filter((_, k) => k !== i);
  return {
    cues: delta ? recorrer(sinElla, i, delta) : sinElla,
    motivos: motivos.filter((m) => m.cue !== i + 1).map((m) => (m.cue > i + 1 ? { ...m, cue: m.cue - 1 } : m)),
  };
};

/** Índices de frases que empiezan antes de que termine la anterior. */
export const encimadas = (cues: Cue[]) => new Set(cues.flatMap((c, k) => (k > 0 && c.start < cues[k - 1].end - 0.001 ? [k] : [])));

export const palabrasPorSegundo = (c: Cue) => c.text.trim().split(/\s+/).filter(Boolean).length / Math.max(0.1, c.end - c.start);
