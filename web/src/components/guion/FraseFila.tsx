import { useState } from "react";
import type { Cue } from "../../../../src/template/types";
import { MOTIVO_NAMES } from "../../screens";
import { palabrasPorSegundo } from "../../lib/tiempos";
import { Button, Input, Select, Textarea } from "../ui";
import { DuracionControl } from "./DuracionControl";
import { EscenaCampo } from "./EscenaCampo";

const PPS_MAX = 3;

/** Una frase del guion: texto, tiempos y motivo visual. La miniatura llega como `media`. */
export const FraseFila = ({
  i,
  cue,
  motivo,
  encimada,
  resaltada,
  media,
  escena,
  onTexto,
  onDuracion,
  onInicio,
  onMotivo,
  onQuitar,
}: {
  i: number;
  cue: Cue;
  motivo: string;
  encimada: boolean;
  resaltada: boolean;
  media?: React.ReactNode;
  /** campo "Qué se ve" (descripción de la escena) */
  escena?: React.ReactNode;
  onTexto: (t: string) => void;
  onDuracion: (s: number) => void;
  onInicio: (s: number) => void;
  onMotivo: (m: string) => void;
  onQuitar: () => void;
}) => {
  const [editandoInicio, setEditandoInicio] = useState(false);
  const pps = palabrasPorSegundo(cue);
  const n = i + 1;

  return (
    <article
      id={`frase-${n}`}
      className={`scroll-mt-24 rounded-xl border p-4 transition-colors motion-reduce:transition-none ${
        resaltada ? "border-accent bg-accent-soft/40" : encimada ? "border-danger/60" : "border-border"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex gap-3 sm:contents">
          <span className="w-6 shrink-0 pt-1 text-right text-sm font-semibold tabular-nums text-text-muted">{n}</span>
          {media}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <Textarea
            rows={2}
            value={cue.text}
            placeholder="Escribe lo que dice la voz en esta frase"
            onChange={(e) => onTexto(e.target.value)}
            aria-label={`Texto de la frase ${n}`}
            className="resize-y text-base leading-snug"
          />
          {cue.text.trim() && (
            <p className={`text-xs tabular-nums ${pps > PPS_MAX ? "text-danger" : "text-text-muted"}`}>
              {pps.toFixed(1)} palabras por segundo
              {pps > PPS_MAX && ": muy rápido para la voz. Alarga la frase o recorta el texto."}
            </p>
          )}
          {escena}
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:w-52">
          <div>
            <span className="mb-1 block text-xs font-medium text-text">Duración</span>
            <DuracionControl valor={cue.end - cue.start} onChange={onDuracion} etiqueta={`la frase ${n}`} />
            <p className={`mt-1 text-xs tabular-nums ${encimada ? "text-danger" : "text-text-muted"}`}>
              {editandoInicio ? (
                <Input
                  type="number"
                  step="0.1"
                  min={0}
                  autoFocus
                  defaultValue={cue.start}
                  onBlur={(e) => {
                    onInicio(Number(e.target.value));
                    setEditandoInicio(false);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  aria-label={`Inicio de la frase ${n} en segundos`}
                  className="mt-1 py-1"
                />
              ) : (
                <>
                  De {cue.start.toFixed(1)} a {cue.end.toFixed(1)} s{" "}
                  <button type="button" className="text-accent hover:underline" onClick={() => setEditandoInicio(true)}>
                    cambiar inicio
                  </button>
                </>
              )}
            </p>
            {encimada && <p className="mt-1 text-xs text-danger">Empieza antes de que termine la frase {i}.</p>}
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-text">Motivo visual</span>
            <Select value={motivo} onChange={(e) => onMotivo(e.target.value)} aria-label={`Motivo de la frase ${n}`}>
              <option value="">Igual que la frase anterior</option>
              {MOTIVO_NAMES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </label>

          <Button size="sm" variant="danger" className="self-start" onClick={onQuitar}>
            Quitar frase
          </Button>
        </div>
      </div>
    </article>
  );
};
