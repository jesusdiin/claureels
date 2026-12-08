/**
 * Movimiento de una frase, escrito como código (reels/<slug>/movimiento/NN.ts, generado por la plataforma).
 *
 * `t`: segundos desde el inicio de la frase. `ids`: objetos nombrados de la ilustración (obj-…).
 * Devuelve, por id, cuánto se desplaza, escala, gira o se desvanece en ese instante.
 * La clave "escena" mueve la ilustración completa. Lo que no aparece queda quieto.
 */
export type Mov = { x?: number; y?: number; s?: number; r?: number; o?: number };
/**
 * `tipos`: data-tipo de cada objeto (animal, arbusto, fruto…). Los movimientos escritos como código
 * (reels antiguos) lo ignoran. `natural` marca los creados con crearMovimiento (escenas/naturales.ts),
 * que ya incluyen la cámara.
 */
export type Movimiento = ((t: number, ids: string[], tipos?: Record<string, string>) => Record<string, Mov>) & { natural?: boolean };
