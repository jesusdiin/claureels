
export const NOMBRES_PIEZAS = ["vaso-espresso", "vaso-latte", "vaso-boba", "vaso-cold-brew", "grano", "hoja", "molecula", "cerebro", "luna", "cold-brew", "prensa", "taza-cafe", "hielo", "tetera", "cappuccino-capas", "capucha"];

export const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

export type Base = { x: number; y: number; s: number; k: string; t: number };
