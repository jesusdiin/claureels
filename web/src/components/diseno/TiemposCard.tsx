import type { ReelJson } from "../../../../src/template/reelSpec";
import { Card, Field, Input } from "../ui";
import { TimeField } from "./TimeField";
import type { SetCampo } from "./types";

export const TiemposCard = ({ json, frases, set }: { json: ReelJson; frases: number; set: SetCampo }) => (
  <Card title="Tiempos clave">
    <p className="mb-4 text-xs text-text-muted">
      Puedes poner segundos fijos o anclarlos a una frase (la frase y un desfase en segundos). Las anclas siguen al guion.
    </p>
    <div className="grid gap-4 @lg:grid-cols-3">
      <TimeField label="Sube el teléfono" value={json.phoneIn} frases={frases} onChange={(v) => set("phoneIn", v)} />
      <TimeField label="Dato grande aparece" value={json.statAt} frases={frases} onChange={(v) => set("statAt", v)} />
      <TimeField label="Cierre (fin de la escena)" value={json.endAt} frases={frases} onChange={(v) => set("endAt", v)} />
    </div>
    <div className="mt-4 grid gap-4 @lg:grid-cols-2">
      <Field label="Duración en segundos (vacío = fin de la última frase + 1.1 s)">
        <Input
          type="number"
          step="0.1"
          value={json.durationSec ?? ""}
          placeholder="auto"
          onChange={(e) => set("durationSec", e.target.value === "" ? undefined : Number(e.target.value))}
        />
      </Field>
    </div>
  </Card>
);
