import type { Cue } from "../../../../src/template/types";

const MIN_SEG = 30;
const MAX_SEG = 90;

/** Estado de una frase en la línea de tiempo: qué le falta para quedar lista. */
const tono = (imagen: boolean, movimiento: boolean, encimada: boolean) =>
  encimada
    ? "border-danger bg-danger/15 text-danger"
    : movimiento
      ? "border-success/60 bg-success/15 text-text"
      : imagen
        ? "border-accent/60 bg-accent-soft text-text"
        : "border-border bg-surface-alt text-text-muted";

/**
 * Pista del guion: un bloque por frase, de ancho proporcional a su duración, sobre una escala que
 * siempre llega al menos a 90 s. La franja 30–90 s marca la duración objetivo.
 */
export const LineaDeTiempo = ({
  cues,
  ilustraciones,
  movimientos,
  encimadas,
  activa,
  onIr,
}: {
  cues: Cue[];
  ilustraciones: boolean[];
  movimientos: boolean[];
  encimadas: Set<number>;
  activa: number | null;
  onIr: (i: number) => void;
}) => {
  const total = cues.length ? cues[cues.length - 1].end : 0;
  const escala = Math.max(MAX_SEG, total) * 1.02;
  const pct = (s: number) => `${(s / escala) * 100}%`;
  const marcas = Array.from({ length: Math.floor(escala / 10) + 1 }, (_, k) => k * 10);

  return (
    <div className="select-none">
      <div className="relative h-12 overflow-hidden rounded-lg border border-border bg-surface">
        {/* franja de duración objetivo y lo que se pasa de 90 s */}
        <div className="absolute inset-y-0 bg-success/5" style={{ left: pct(MIN_SEG), width: pct(MAX_SEG - MIN_SEG) }} />
        {total > MAX_SEG && <div className="absolute inset-y-0 bg-warning/15" style={{ left: pct(MAX_SEG), width: pct(total - MAX_SEG) }} />}
        {[MIN_SEG, MAX_SEG].map((s) => (
          <div key={s} className="absolute inset-y-0 border-l border-dashed border-text-muted/50" style={{ left: pct(s) }} />
        ))}

        {cues.map((c, i) => {
          const ancho = c.end - c.start;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onIr(i)}
              title={`Frase ${i + 1} · ${ancho.toFixed(1)} s${c.text ? `\n${c.text}` : ""}`}
              aria-label={`Ir a la frase ${i + 1}`}
              className={`absolute inset-y-1.5 flex items-center justify-center overflow-hidden rounded-md border text-[11px] font-medium tabular-nums transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${tono(
                !!ilustraciones[i],
                !!movimientos[i],
                encimadas.has(i),
              )} ${activa === i ? "ring-2 ring-accent" : ""}`}
              style={{ left: pct(c.start), width: `max(${pct(ancho)}, 6px)` }}
            >
              {ancho / escala > 0.018 ? i + 1 : ""}
            </button>
          );
        })}
      </div>

      {/* escala en segundos */}
      <div className="relative mt-1 h-4 text-[10px] tabular-nums text-text-muted">
        {marcas.map((s) => (
          <span
            key={s}
            className={`absolute -translate-x-1/2 ${s === MIN_SEG || s === MAX_SEG ? "font-semibold text-text" : ""}`}
            style={{ left: pct(s) }}
          >
            {s === 0 ? "" : `${s}s`}
          </span>
        ))}
      </div>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-text-muted">
        <Leyenda className="border-border bg-surface-alt">Sin imagen</Leyenda>
        <Leyenda className="border-accent/60 bg-accent-soft">Con imagen</Leyenda>
        <Leyenda className="border-success/60 bg-success/15">Con movimiento</Leyenda>
        {encimadas.size > 0 && <Leyenda className="border-danger bg-danger/15">Encimada con la anterior</Leyenda>}
      </div>
    </div>
  );
};

const Leyenda = ({ className, children }: { className: string; children: string }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className={`h-2.5 w-4 rounded-sm border ${className}`} />
    {children}
  </span>
);
