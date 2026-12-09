import type { Cue } from "../../../src/template/types";

/** 00:12.10 → minutos, segundos y fotogramas (a 30 fps). */
export const timecode = (frame: number, fps: number) => {
  const f = Math.max(0, Math.round(frame));
  const seg = Math.floor(f / fps);
  const resto = f % fps;
  const mm = String(Math.floor(seg / 60)).padStart(2, "0");
  const ss = String(seg % 60).padStart(2, "0");
  return `${mm}:${ss}.${String(resto).padStart(2, "0")}`;
};

/** 0:05, 1:30: etiquetas de la regla. */
export const minSeg = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Índice de la frase que suena en el segundo `t` (o -1 entre frases). */
export const fraseEn = (cues: Cue[], t: number) => cues.findIndex((c) => t >= c.start && t < c.end);

/** Marca mayor de la regla: el menor paso que deja al menos ~70 px entre etiquetas. */
export const pasoDeRegla = (pxPorSeg: number) => [1, 2, 5, 10, 15, 30, 60].find((p) => p * pxPorSeg >= 70) ?? 60;

export const ZOOM_MIN = 6;
export const ZOOM_MAX = 160;
export const limitarZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(z)));
