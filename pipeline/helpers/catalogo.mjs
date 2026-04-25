import { ROOT } from "../utils/paths.mjs";
import fs from "node:fs";
import path from "node:path";

// Pantallas maqueta registradas en src/template/reelSpec.ts (SCREENS)
export const PANTALLAS_MAQUETA = ["corte-de-caja"];
// Motivos ilustrados (espejo de MOTIVOS en src/template/motivos/index.tsx) y escenas válidas
export const CATALOGO = JSON.parse(fs.readFileSync(path.join(ROOT, "src/template/motivos/catalogo.json"), "utf8"));
/** Escenas completas: lo que Claude elige para cada frase del guion nuevo. */
export const ESCENA_NAMES = CATALOGO.escenas;
/** Iconos sueltos (Reels antiguos) y escenas: todo lo que el render sabe dibujar. */
export const MOTIVO_NAMES = [...ESCENA_NAMES, ...CATALOGO.motivos];
/** Piezas que puede llevar una escena de la marca, y tipos de widget de dato. */
export const OBJETO_NAMES = CATALOGO.objetos;
export const WIDGET_TIPOS = CATALOGO.widgets;

export const ESCENAS = ["cafe", "motivos", "ninguna"];
