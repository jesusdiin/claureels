import type { ReelJson } from "../../../../src/template/reelSpec";
import { Card, Field, Input } from "../ui";
import type { SetCampo } from "./types";

export const MusicaVozCard = ({ json, set }: { json: ReelJson; set: SetCampo }) => (
  <Card title="Música y voz">
    <div className="grid gap-4 @lg:grid-cols-3">
      <Field label="Música (public/audio/…)">
        <Input value={json.music.src} onChange={(e) => set("music", { ...json.music, src: e.target.value })} />
      </Field>
      <Field label="Volumen música (0–1)">
        <Input type="number" step="0.05" min={0} max={1} value={json.music.volume} onChange={(e) => set("music", { ...json.music, volume: Number(e.target.value) })} />
      </Field>
      <Field label="Voz en off (vacío = sin voz)">
        <Input
          value={json.voice?.src ?? ""}
          placeholder="hora-pico/voz.mp3"
          onChange={(e) => set("voice", e.target.value ? { src: e.target.value } : undefined)}
        />
      </Field>
    </div>
  </Card>
);
