import { useSyncExternalStore } from "react";

/**
 * Fotograma actual del preview, fuera del estado de React: el Player lo actualiza 30 veces por segundo y
 * solo se vuelven a pintar los componentes que lo leen (playhead, timecode, frase activa).
 */
export type Reloj = {
  get: () => number;
  set: (f: number) => void;
  suscribir: (fn: () => void) => () => void;
};

export const crearReloj = (): Reloj => {
  let frame = 0;
  const oyentes = new Set<() => void>();
  return {
    get: () => frame,
    set: (f) => {
      if (f === frame) return;
      frame = f;
      oyentes.forEach((fn) => fn());
    },
    suscribir: (fn) => {
      oyentes.add(fn);
      return () => oyentes.delete(fn);
    },
  };
};

/** Fotograma actual (se vuelve a pintar en cada fotograma). */
export const useFrame = (reloj: Reloj) => useSyncExternalStore(reloj.suscribir, reloj.get);

/** Un valor derivado del fotograma: solo se vuelve a pintar cuando ese valor cambia. */
export const useDelFrame = <T,>(reloj: Reloj, calcular: (frame: number) => T) =>
  useSyncExternalStore(reloj.suscribir, () => calcular(reloj.get()));
