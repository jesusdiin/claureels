import type { ReelJson } from "../../../src/template/reelSpec";
import { DatoCierreCard } from "./diseno/DatoCierreCard";
import { EscenaCard } from "./diseno/EscenaCard";
import { EtiquetasCard } from "./diseno/EtiquetasCard";
import { MusicaVozCard } from "./diseno/MusicaVozCard";
import { TiemposCard } from "./diseno/TiemposCard";
import type { SetCampo } from "./diseno/types";

/** Pantalla de diseño de un Reel: tiempos, etiquetas, escena, dato y cierre, música y voz. */
export const DisenoForm = ({ json, frases, onChange }: { json: ReelJson; frases: number; onChange: (j: ReelJson) => void }) => {
  const set: SetCampo = (k, v) => onChange({ ...json, [k]: v });
  return (
    <div className="space-y-6">
      <TiemposCard json={json} frases={frases} set={set} />
      <EtiquetasCard json={json} frases={frases} set={set} />
      <EscenaCard json={json} set={set} />
      <DatoCierreCard json={json} set={set} />
      <MusicaVozCard json={json} set={set} />
    </div>
  );
};
