import type { Cue } from "../../../src/template/types";
import { MOTIVO_NAMES } from "../screens";
import { urlPublic } from "../api";
import { Button, Input, Select } from "./ui";

export type MotivoFrase = { cue: number; motivo: string; descripcion?: string };
const palabras = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const redondea = (n: number) => Math.round(n * 100) / 100;

/**
 * Tabla de frases: tiempos, texto y motivo visual. Al agregar o quitar una frase, los motivos
 * siguen a su frase (se renumeran junto con ella).
 */
export const GuionEditor = ({
  cues,
  motivos,
  onChange,
  slug,
  ilustraciones = [],
  movimientos = [],
  svgs = [],
  version = 0,
  ocupado = false,
  sucio = false,
  onIlustrar,
  onMover,
}: {
  cues: Cue[];
  motivos: MotivoFrase[];
  onChange: (cues: Cue[], motivos: MotivoFrase[]) => void;
  slug?: string;
  ilustraciones?: boolean[];
  movimientos?: boolean[];
  svgs?: string[];
  version?: number;
  ocupado?: boolean;
  sucio?: boolean;
  onIlustrar?: (n: number) => void;
  onMover?: (n: number) => void;
}) => {
  const set = (i: number, patch: Partial<Cue>) => onChange(cues.map((c, k) => (k === i ? { ...c, ...patch } : c)), motivos);
  const quitar = (i: number) =>
    onChange(
      cues.filter((_, k) => k !== i),
      motivos.filter((m) => m.cue !== i + 1).map((m) => (m.cue > i + 1 ? { ...m, cue: m.cue - 1 } : m)),
    );
  const agregar = (i: number) => {
    const prev = cues[i];
    const start = prev ? redondea(prev.end + 0.2) : 0.2;
    const nuevo: Cue = { start, end: redondea(start + 2.5), text: "" };
    onChange(
      [...cues.slice(0, i + 1), nuevo, ...cues.slice(i + 1)],
      motivos.map((m) => (m.cue > i + 1 ? { ...m, cue: m.cue + 1 } : m)),
    );
  };
  const fijarMotivo = (i: number, motivo: string) => {
    const cue = i + 1;
    const resto = motivos.filter((m) => m.cue !== cue);
    onChange(cues, motivo ? [...resto, { cue, motivo }].sort((a, b) => a.cue - b.cue) : resto);
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[2.5rem_5rem_5rem_1fr_10rem_auto] gap-2 px-1 text-xs text-text-muted">
        <span />
        <span>Inicio (s)</span>
        <span>Fin (s)</span>
        <span>Texto</span>
        <span>Motivo visual</span>
        <span />
      </div>
      {cues.map((c, i) => {
        const pps = palabras(c.text) / Math.max(0.1, c.end - c.start);
        const motivo = motivos.find((m) => m.cue === i + 1)?.motivo ?? "";
        return (
          <div key={i} className="grid grid-cols-[2.5rem_5rem_5rem_1fr_10rem_auto] items-start gap-2">
            <span className="pt-2 text-center text-xs text-text-muted">{i + 1}</span>
            <Input type="number" step="0.1" value={c.start} onChange={(e) => set(i, { start: Number(e.target.value) })} aria-label={`inicio ${i + 1}`} />
            <Input type="number" step="0.1" value={c.end} onChange={(e) => set(i, { end: Number(e.target.value) })} aria-label={`fin ${i + 1}`} />
            <div>
              <Input value={c.text} onChange={(e) => set(i, { text: e.target.value })} aria-label={`texto ${i + 1}`} />
              {pps > 3 && <p className="mt-0.5 text-[11px] text-danger">{pps.toFixed(1)} palabras/s: amplía el tiempo o acorta la frase</p>}
            </div>
            <div>
            <Select value={motivo} onChange={(e) => fijarMotivo(i, e.target.value)} aria-label={`motivo ${i + 1}`}>
              <option value="">— sigue el anterior —</option>
              {MOTIVO_NAMES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
            {motivos.find((m) => m.cue === i + 1)?.descripcion && (
              <p className="mt-0.5 text-[11px] leading-snug text-text-muted">{motivos.find((m) => m.cue === i + 1)?.descripcion}</p>
            )}
            {slug && onIlustrar && (
              <div className="mt-2 space-y-1">
                {ilustraciones[i] ? (
                  <img
                    src={`${urlPublic(`${slug}/escenas/${svgs[i] ?? String(i + 1).padStart(2, "0")}.svg`)}?v=${version}`}
                    alt={`ilustración de la frase ${i + 1}`}
                    className="h-24 w-full rounded bg-surface-alt object-contain"
                  />
                ) : (
                  <p className="text-[11px] text-text-muted">Sin imagen todavía.</p>
                )}
                <Button className="w-full px-2 text-xs" disabled={ocupado || sucio || !c.text.trim()} title={sucio ? "Guarda los cambios antes" : undefined} onClick={() => onIlustrar(i + 1)}>
                  {ocupado ? "Generando…" : ilustraciones[i] ? "Regenerar imagen" : "Generar imagen"}
                </Button>
                {onMover && (
                  <>
                    <p className="text-[11px] text-text-muted">{movimientos[i] ? "Movimiento: listo" : "Movimiento: pendiente"}</p>
                    <Button className="w-full px-2 text-xs" disabled={ocupado || sucio || !ilustraciones[i]} title={sucio ? "Guarda los cambios antes" : undefined} onClick={() => onMover(i + 1)}>
                      {movimientos[i] ? "Regenerar movimiento" : "Generar movimiento"}
                    </Button>
                  </>
                )}
              </div>
            )}
            </div>
            <div className="flex gap-1">
              <Button className="px-2" title="Agregar después" onClick={() => agregar(i)}>+</Button>
              <Button className="px-2" variant="danger" title="Quitar" onClick={() => quitar(i)}>×</Button>
            </div>
          </div>
        );
      })}
      {cues.length === 0 && <p className="py-6 text-center text-sm text-text-muted">Sin frases todavía. Genera el guion en el paso Idea o agrega una frase.</p>}
      <Button onClick={() => agregar(cues.length - 1)}>+ Frase al final</Button>
    </div>
  );
};
