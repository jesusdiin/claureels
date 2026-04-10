import catalogo from "../../src/template/motivos/catalogo.json";

// Motivos ilustrados: misma lista que src/template/motivos/catalogo.json (la usan la CLI y el render).
export const ESCENA_NAMES_VISUAL = catalogo.escenas as string[];
export const MOTIVO_NAMES = [...catalogo.escenas, ...catalogo.motivos] as string[];

export const ESCENA_NAMES = [
  { valor: "motivos", texto: "Motivos por frase (marketing)" },
  { valor: "ninguna", texto: "Fondo liso" },
  { valor: "cafe", texto: "Barra del café (demo POS)" },
] as const;

/** Pantallas maqueta de la demo POS (espejo de PANTALLAS_MAQUETA en scripts/reel.mjs). */
export const SCREEN_NAMES = ["corte-de-caja"] as const;
