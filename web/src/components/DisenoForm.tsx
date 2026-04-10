import type { ReelJson, TimeRef } from "../../../src/template/reelSpec";
import { SCREEN_NAMES } from "../screens";
import { Btn, Card, Field, Input, Select } from "./ui";

type Label = ReelJson["labels"][number];

export const DisenoForm = ({ json, frases, onChange }: { json: ReelJson; frases: number; onChange: (j: ReelJson) => void }) => {
  const set = <K extends keyof ReelJson>(k: K, v: ReelJson[K]) => onChange({ ...json, [k]: v });
  const setLabel = (i: number, patch: Partial<Label>) =>
    set("labels", json.labels.map((l, k) => (k === i ? { ...l, ...patch } : l)));

  return (
    <div className="space-y-6">
      <Card title="Tiempos clave">
        <p className="mb-4 text-xs text-muted">
          Puedes poner segundos fijos o anclarlos a una frase (la frase y un desfase en segundos). Las anclas siguen al guion.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <TimeField label="Sube el teléfono" value={json.phoneIn} frases={frases} onChange={(v) => set("phoneIn", v)} />
          <TimeField label="Dato grande aparece" value={json.statAt} frases={frases} onChange={(v) => set("statAt", v)} />
          <TimeField label="Cierre (fin de la escena)" value={json.endAt} frases={frases} onChange={(v) => set("endAt", v)} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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

      <Card
        title="Etiquetas de datos"
        aside={
          <Btn
            onClick={() =>
              set("labels", [...json.labels, { at: { cue: 1, offset: 0 }, dur: 2, text: "Etiqueta:", value: "" }])
            }
          >
            + Etiqueta
          </Btn>
        }
      >
        {json.labels.length === 0 && <p className="text-sm text-muted">Sin etiquetas.</p>}
        <div className="space-y-3">
          {json.labels.map((l, i) => (
            <div key={i} className="grid gap-3 rounded-lg border border-white/10 p-3 sm:grid-cols-[1fr_1fr_auto]">
              <Field label="Texto">
                <Input value={l.text} onChange={(e) => setLabel(i, { text: e.target.value })} />
              </Field>
              <Field label="Valor (en caramelo)">
                <Input value={l.value ?? ""} onChange={(e) => setLabel(i, { value: e.target.value })} />
              </Field>
              <div className="flex items-end">
                <Btn variant="danger" onClick={() => set("labels", json.labels.filter((_, k) => k !== i))}>
                  Quitar
                </Btn>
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

      <Card title="Escena y grabación">
        <div className="grid gap-4 sm:grid-cols-3">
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
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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

      <Card title="Dato grande y cierre">
        <div className="grid gap-4 sm:grid-cols-3">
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
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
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

      <Card title="Música y voz">
        <div className="grid gap-4 sm:grid-cols-3">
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
    </div>
  );
};

/** Un tiempo: segundos fijos o { cue, offset } anclado a una frase del guion. */
const TimeField = ({ label, value, frases, onChange }: { label: string; value: TimeRef; frases: number; onChange: (v: TimeRef) => void }) => {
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
