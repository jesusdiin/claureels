import type { ReelJson } from "../../../../src/template/reelSpec";
import { SCREEN_NAMES } from "../../screens";
import { Card, Field, Input, Select } from "../ui";
import type { SetCampo } from "./types";

export const EscenaCard = ({ json, set }: { json: ReelJson; set: SetCampo }) => (
  <Card title="Escena y grabación">
    <div className="grid gap-4 @lg:grid-cols-3">
      <Field label="Clientes en la fila">
        <Input type="number" min={0} value={json.queue ?? 0} onChange={(e) => set("queue", Number(e.target.value))} />
      </Field>
      <Field label="Texto del gancho">
        <Input value={json.hookLabel?.text ?? ""} onChange={(e) => set("hookLabel", e.target.value ? { text: e.target.value, value: json.hookLabel?.value } : undefined)} />
      </Field>
      <label className="flex items-center gap-2 pt-5 text-sm">
        <input type="checkbox" checked={!!json.night} onChange={(e) => set("night", e.target.checked)} /> Escena de noche
      </label>
    </div>
    <div className="mt-4 grid gap-4 @lg:grid-cols-2">
      <Field label="Grabación">
        <Select
          value={json.recording.kind}
          onChange={(e) =>
            set(
              "recording",
              e.target.value === "mock"
                ? { kind: "mock", screen: "corte-de-caja" }
                : e.target.value === "video"
                  ? { kind: "video", src: "", durationFrames: 300, startAt: 0 }
                  : { kind: e.target.value as "card" | "none" },
            )
          }
        >
          <option value="none">Sin teléfono (recomendado para marketing)</option>
          <option value="card">Tarjeta del dato</option>
          <option value="mock">Maqueta POS de la demo</option>
          <option value="video">Grabación real (video)</option>
        </Select>
      </Field>
      {json.recording.kind === "mock" && (
        <Field label="Pantalla">
          <Select value={json.recording.screen} onChange={(e) => set("recording", { kind: "mock", screen: e.target.value as "corte-de-caja" })}>
            {SCREEN_NAMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {json.recording.kind === "video" && (
        <>
          <Field label="Archivo dentro de public/ (p. ej. hora-pico/app.mp4)">
            <Input value={json.recording.src} onChange={(e) => set("recording", { ...json.recording, src: e.target.value } as ReelJson["recording"])} />
          </Field>
          <Field label="Duración (fotogramas a 30 fps)">
            <Input type="number" value={json.recording.durationFrames} onChange={(e) => set("recording", { ...json.recording, durationFrames: Number(e.target.value) } as ReelJson["recording"])} />
          </Field>
          <Field label="Empieza en el segundo del Reel">
            <Input type="number" step="0.1" value={json.recording.startAt} onChange={(e) => set("recording", { ...json.recording, startAt: Number(e.target.value) } as ReelJson["recording"])} />
          </Field>
        </>
      )}
    </div>
  </Card>
);
