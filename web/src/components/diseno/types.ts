import type { ReelJson } from "../../../../src/template/reelSpec";

export type Label = ReelJson["labels"][number];
/** Actualiza un campo del reel.json de la pantalla de diseño. */
export type SetCampo = <K extends keyof ReelJson>(k: K, v: ReelJson[K]) => void;
