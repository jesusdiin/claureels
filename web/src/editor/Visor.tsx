import { useEffect } from "react";
import { Player } from "@remotion/player";
import { ReelTemplate } from "../../../src/template/ReelTemplate";
import { W, H } from "../../../src/theme";
import { useEditor } from "./contexto";
import { useFrame } from "./reloj";
import { timecode } from "./tiempo";

/** Preview del Reel (el mismo ReelTemplate que el render, con el borrador y los movimientos) y su transporte. */
export const Visor = ({ onReproduciendo }: { onReproduciendo: (v: boolean) => void }) => {
  const { spec, errorSpec, playerRef, reloj, ir } = useEditor();
  const hayPlayer = !!spec;

  // el Player avisa cada fotograma: se guarda en el reloj, no en el estado de React
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const alFrame = (e: { detail: { frame: number } }) => reloj.set(e.detail.frame);
    const alPlay = () => onReproduciendo(true);
    const alPausa = () => onReproduciendo(false);
    p.addEventListener("frameupdate", alFrame);
    p.addEventListener("play", alPlay);
    p.addEventListener("pause", alPausa);
    p.seekTo(reloj.get());
    return () => {
      p.removeEventListener("frameupdate", alFrame);
      p.removeEventListener("play", alPlay);
      p.removeEventListener("pause", alPausa);
    };
  }, [hayPlayer, playerRef, reloj, onReproduciendo]);

  return (
    <section aria-label="Vista previa" className="flex min-h-0 min-w-0 flex-col">
      <div className="relative min-h-0 flex-1 p-4 [background:radial-gradient(ellipse_at_center,#15213d_0%,var(--canvas)_70%)]">
        {/* el escenario mide su caja: el video 9:16 toma el mayor tamaño que cabe sin deformarse */}
        <div className="flex h-full w-full items-center justify-center [container-type:size]">
        {spec ? (
          <div
            className="aspect-[9/16] overflow-hidden rounded-md shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/5"
            style={{ height: "min(100cqh, calc(100cqw * 16 / 9))" }}
          >
            <Player
              ref={playerRef}
              component={ReelTemplate}
              inputProps={{ spec }}
              durationInFrames={spec.durationInFrames}
              fps={30}
              compositionWidth={W}
              compositionHeight={H}
              clickToPlay
              spaceKeyToPlayOrPause={false}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        ) : (
          <div className="max-w-xs text-center text-sm text-text-muted">
            <p className="text-text">No se puede mostrar el video.</p>
            <p className="mt-1">{errorSpec}</p>
            <button type="button" className="mt-3 text-accent hover:underline" onClick={() => ir("idea")}>
              Escribir el guion desde la idea
            </button>
          </div>
        )}
        </div>
      </div>
      <Transporte />
    </section>
  );
};

const Transporte = () => {
  const { playerRef, reloj, reproduciendo, fps, total, irASegundo, spec } = useEditor();
  const frame = useFrame(reloj);
  const boton = "flex h-8 w-8 items-center justify-center rounded-md text-text-muted hover:bg-surface-alt hover:text-text disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-accent";
  const paso = (d: number) => irASegundo((reloj.get() + d) / fps);
  return (
    <div className="flex items-center justify-center gap-1 border-t border-border bg-surface px-3 py-1.5">
      <button type="button" className={boton} disabled={!spec} onClick={() => irASegundo(0)} aria-label="Ir al inicio" title="Inicio (Home)">
        <Icono d="M6 5v14M19 5l-10 7 10 7z" />
      </button>
      <button type="button" className={boton} disabled={!spec} onClick={() => paso(-1)} aria-label="Fotograma anterior" title="Fotograma anterior (←)">
        <Icono d="M15 6l-6 6 6 6" />
      </button>
      <button
        type="button"
        className="mx-1 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white hover:bg-accent-hover disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        disabled={!spec}
        onClick={() => playerRef.current?.toggle()}
        aria-label={reproduciendo ? "Pausar" : "Reproducir"}
        title="Reproducir o pausar (Espacio)"
      >
        {reproduciendo ? <Icono d="M8 5v14M16 5v14" grueso /> : <Icono d="M7 4l13 8-13 8z" relleno />}
      </button>
      <button type="button" className={boton} disabled={!spec} onClick={() => paso(1)} aria-label="Fotograma siguiente" title="Fotograma siguiente (→)">
        <Icono d="M9 6l6 6-6 6" />
      </button>
      <button type="button" className={boton} disabled={!spec} onClick={() => irASegundo(total)} aria-label="Ir al final" title="Final (End)">
        <Icono d="M18 5v14M5 5l10 7-10 7z" />
      </button>
      <span className="ml-3 text-sm tabular-nums">
        <span className="text-text">{timecode(frame, fps)}</span>
        <span className="text-text-muted"> / {timecode(total * fps, fps)}</span>
      </span>
    </div>
  );
};

export const Icono = ({ d, relleno = false, grueso = false }: { d: string; relleno?: boolean; grueso?: boolean }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill={relleno ? "currentColor" : "none"} stroke="currentColor" strokeWidth={grueso ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
