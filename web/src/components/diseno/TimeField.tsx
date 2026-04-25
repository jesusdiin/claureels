import type { TimeRef } from "../../../../src/template/reelSpec";
import { Field, Input, Select } from "../ui";

/** Un tiempo: segundos fijos o { cue, offset } anclado a una frase del guion. */
export const TimeField = ({ label, value, frases, onChange }: { label: string; value: TimeRef; frases: number; onChange: (v: TimeRef) => void }) => {
  const ancla = typeof value !== "number";
  return (
    <div className="space-y-1.5">
      <Field label={label}>
        <Select value={ancla ? "frase" : "seg"} onChange={(e) => onChange(e.target.value === "frase" ? { cue: 1, offset: 0 } : 0)}>
          <option value="frase">En una frase</option>
          <option value="seg">En segundos</option>
        </Select>
      </Field>
      {ancla ? (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Frase">
            <Input type="number" min={1} max={Math.max(1, frases)} value={value.cue} onChange={(e) => onChange({ cue: Number(e.target.value), offset: value.offset })} />
          </Field>
          <Field label="Desfase (s)">
            <Input type="number" step="0.05" value={value.offset ?? 0} onChange={(e) => onChange({ cue: value.cue, offset: Number(e.target.value) })} />
          </Field>
        </div>
      ) : (
        <Field label="Segundos">
          <Input type="number" step="0.05" value={value} onChange={(e) => onChange(Number(e.target.value))} />
        </Field>
      )}
    </div>
  );
};
