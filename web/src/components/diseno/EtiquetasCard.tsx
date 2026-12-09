import type { ReelJson } from "../../../../src/template/reelSpec";
import { Button, Card, Field, Input } from "../ui";
import { TimeField } from "./TimeField";
import type { Label, SetCampo } from "./types";

export const EtiquetasCard = ({ json, frases, set }: { json: ReelJson; frases: number; set: SetCampo }) => {
  const setLabel = (i: number, patch: Partial<Label>) => set("labels", json.labels.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  return (
    <Card
      title="Etiquetas de datos"
      aside={<Button onClick={() => set("labels", [...json.labels, { at: { cue: 1, offset: 0 }, dur: 2, text: "Etiqueta:", value: "" }])}>+ Etiqueta</Button>}
    >
      {json.labels.length === 0 && <p className="text-sm text-text-muted">Sin etiquetas.</p>}
      <div className="space-y-3">
        {json.labels.map((l, i) => (
          <div key={i} className="grid gap-3 rounded-lg border border-border p-3 @lg:grid-cols-[1fr_1fr_auto]">
            <Field label="Texto">
              <Input value={l.text} onChange={(e) => setLabel(i, { text: e.target.value })} />
            </Field>
            <Field label="Valor (en caramelo)">
              <Input value={l.value ?? ""} onChange={(e) => setLabel(i, { value: e.target.value })} />
            </Field>
            <div className="flex items-end">
              <Button variant="danger" onClick={() => set("labels", json.labels.filter((_, k) => k !== i))}>
                Quitar
              </Button>
            </div>
            <div className="sm:col-span-2">
              <TimeField label="Aparece en" value={l.at} frases={frases} onChange={(v) => setLabel(i, { at: v })} />
            </div>
            <Field label="Se queda (segundos)">
              <Input type="number" step="0.1" value={l.dur} onChange={(e) => setLabel(i, { dur: Number(e.target.value) })} />
            </Field>
          </div>
        ))}
      </div>
    </Card>
  );
};
