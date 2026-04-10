/**
 * Movimiento de una frase, escrito como código (reels/<slug>/movimiento/NN.ts, generado por la plataforma).
 *
 * `t`: segundos desde el inicio de la frase. `ids`: objetos nombrados de la ilustración (obj-…).
 * Devuelve, por id, cuánto se desplaza, escala, gira o se desvanece en ese instante.
 * La clave "escena" mueve la ilustración completa. Lo que no aparece queda quieto.
 */
export type Mov = { x?: number; y?: number; s?: number; r?: number; o?: number };
export type Movimiento = (t: number, ids: string[]) => Record<string, Mov>;
