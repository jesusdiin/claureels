import { useRef } from "react";
import type { Cue } from "../../../../src/template/types";
import { cambiarDuracion, cambiarInicio, encimadas as calcularEncimadas } from "../../lib/tiempos";
import { useEditor } from "../contexto";
import { useDelFrame } from "../reloj";
import { fraseEn } from "../tiempo";
import { MARGEN } from "./LineaDeTiempo";

type Arrastre = { i: number; modo: "borde" | "cuerpo"; x0: number; base: Cue[]; movido: boolean };
const UMBRAL_PX = 3;
const decima = (s: number) => Math.round(s * 10) / 10;

/**
 * Pista de frases: un clip por frase. Clic: la selecciona y lleva el playhead a su inicio. Arrastrar el
 * cuerpo cambia el inicio y el borde derecho la duración (con "Mover las siguientes", las demás se recorren).
 */
export const PistaFrases = () => {
  const { cues, setCues, enCadena, zoom, seleccion, seleccionar, reloj, fps } = useEditor();
  const activa = useDelFrame(reloj, (f) => fraseEn(cues, f / fps));
  const encimadas = calcularEncimadas(cues);
  const arrastre = useRef<Arrastre | null>(null);

  const empezar = (e: React.PointerEvent<HTMLElement>, i: number, modo: Arrastre["modo"]) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastre.current = { i, modo, x0: e.clientX, base: cues, movido: false };
  };
  const mover = (e: React.PointerEvent) => {
    const a = arrastre.current;
    if (!a) return;
    const dx = e.clientX - a.x0;
    if (!a.movido && Math.abs(dx) < UMBRAL_PX) return;
    a.movido = true;
    const ds = dx / zoom;
    const c = a.base[a.i];
    setCues(a.modo === "borde" ? cambiarDuracion(a.base, a.i, decima(c.end - c.start + ds), enCadena) : cambiarInicio(a.base, a.i, decima(c.start + ds), enCadena));
  };
  const soltar = () => {
    const a = arrastre.current;
    arrastre.current = null;
    if (a && !a.movido) seleccionar(a.i, true);
  };

  return (
    <div className="absolute inset-0" onPointerMove={mover} onPointerUp={soltar} onPointerCancel={() => (arrastre.current = null)}>
      {cues.map((c, i) => {
        const ancho = Math.max(6, (c.end - c.start) * zoom);
        const sel = seleccion === i;
        const encimada = encimadas.has(i);
        return (
          <div
            key={i}
            role="button"
            tabIndex={0}
            aria-label={`Frase ${i + 1}: ${c.text || "sin texto"}, ${(c.end - c.start).toFixed(1)} s`}
            aria-pressed={sel}
            title={`Frase ${i + 1} · ${c.start.toFixed(1)}–${c.end.toFixed(1)} s\n${c.text}\nArrastra para mover; el borde derecho cambia la duración.`}
            onPointerDown={(e) => empezar(e, i, "cuerpo")}
            onKeyDown={(e) => {
              if (e.key === "Enter") seleccionar(i, true);
            }}
            className={`group absolute inset-y-1 flex cursor-grab items-center overflow-hidden rounded-[5px] border text-[11px] leading-tight select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
              encimada
                ? "border-danger bg-danger/25"
                : sel
                  ? "border-playhead bg-pista-frase/80 text-text"
                  : activa === i
                    ? "border-pista-frase bg-pista-frase/65 text-text"
                    : "border-pista-frase/70 bg-pista-frase/40 text-text/90 hover:bg-pista-frase/55"
            }`}
            style={{ left: MARGEN + c.start * zoom, width: ancho }}
          >
            {ancho > 22 && (
              <span className="truncate px-1.5">
                <span className="font-semibold tabular-nums">{i + 1}</span>
                {ancho > 60 && c.text ? <span className="text-text/80"> {c.text}</span> : null}
              </span>
            )}
            <span
              onPointerDown={(e) => empezar(e, i, "borde")}
              className="absolute inset-y-0 right-0 w-2 cursor-ew-resize bg-playhead/0 group-hover:bg-playhead/40"
              aria-hidden="true"
            />
          </div>
        );
      })}
    </div>
  );
};
