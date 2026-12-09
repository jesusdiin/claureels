import type { ReelJson } from "../../../../src/template/reelSpec";
import { Card, Field, Input } from "../ui";
import type { SetCampo } from "./types";

export const DatoCierreCard = ({ json, set }: { json: ReelJson; set: SetCampo }) => (
  <Card title="Dato grande y cierre">
    <div className="grid gap-4 @lg:grid-cols-3">
      <Field label="Número">
        <Input value={json.stat.value} onChange={(e) => set("stat", { ...json.stat, value: e.target.value })} />
      </Field>
      <Field label="Unidad">
        <Input value={json.stat.unit} onChange={(e) => set("stat", { ...json.stat, unit: e.target.value })} />
      </Field>
      <Field label="Descripción">
        <Input value={json.stat.caption} onChange={(e) => set("stat", { ...json.stat, caption: e.target.value })} />
      </Field>
    </div>
    <div className="mt-4 grid gap-4 @lg:grid-cols-3">
      <Field label="Eslogan">
        <Input value={json.endCard.tagline} onChange={(e) => set("endCard", { ...json.endCard, tagline: e.target.value })} />
      </Field>
      <Field label="Botón">
        <Input value={json.endCard.cta} onChange={(e) => set("endCard", { ...json.endCard, cta: e.target.value })} />
      </Field>
      <Field label="Letra chica">
        <Input value={json.endCard.fine} onChange={(e) => set("endCard", { ...json.endCard, fine: e.target.value })} />
      </Field>
    </div>
  </Card>
);
