import type { Cue } from "../../../src/template/types";
import type { ReelJson } from "../../../src/template/reelSpec";
import type { Detalle } from "../api";

/** Lo que cada paso necesita del editor. El borrador (json, cues) no se guarda hasta pulsar Guardar. */
export type PasoProps = {
  slug: string;
  detalle: Detalle;
  json: ReelJson;
  setJson: (j: ReelJson) => void;
  cues: Cue[];
  setCues: (c: Cue[]) => void;
  sucio: boolean;
  recargar: () => void;
  ir: (p: "idea" | "guion" | "diseno" | "audio" | "render") => void;
};
