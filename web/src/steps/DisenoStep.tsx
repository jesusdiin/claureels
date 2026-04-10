import { Preview } from "../components/Preview";
import { DisenoForm } from "../components/DisenoForm";
import { Card, Select } from "../components/ui";
import { ESCENA_NAMES } from "../screens";
import type { PasoProps } from "./types";
import type { ReelJson } from "../../../src/template/reelSpec";

/** Escena de fondo y cierre con logotipo opcional. */
const EscenaForm = ({ json, onChange }: { json: ReelJson; onChange: (j: ReelJson) => void }) => (
  <Card title="Escena y cierre">
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-xs text-muted">
        <span className="mb-1 block">Fondo</span>
        <Select value={json.escena ?? "cafe"} onChange={(e) => onChange({ ...json, escena: e.target.value as ReelJson["escena"] })}>
          {ESCENA_NAMES.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </Select>
      </label>
      <label className="flex items-center gap-3 pt-5 text-sm">
        <input
          type="checkbox"
          checked={!!json.endCard.logo}
          onChange={(e) => onChange({ ...json, endCard: { ...json.endCard, logo: e.target.checked } })}
        />
        Mostrar el logotipo del POS al final
      </label>
    </div>
    <p className="mt-3 text-xs text-muted">Motivos por frase se eligen en el paso Guion.</p>
  </Card>
);

/** Paso 3: escena, tiempos, etiquetas y pantalla. Preview a la derecha. */
export const DisenoStep = ({ slug, json, setJson, cues }: PasoProps) => {
  const sinDato = json.recording.kind === "card" && json.stat.value === "0";
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-4">
        {sinDato && (
          <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
            El dato grande todavía es el de ejemplo (0). Ponle el número y la descripción en «Dato grande y cierre», que es lo que muestra la tarjeta del teléfono.
          </p>
        )}
        <EscenaForm json={json} onChange={setJson} />
        <DisenoForm json={json} frases={cues.length} onChange={setJson} />
      </div>
      <aside className="xl:sticky xl:top-24 xl:self-start">
        <Card title="Vista previa">
          <Preview slug={slug} json={json} cues={cues} />
        </Card>
      </aside>
    </div>
  );
};
