import { useEffect, useRef, useState, type RefObject } from "react";
import { useEditor } from "../contexto";
import { useFrame } from "../reloj";
import { minSeg, pasoDeRegla, ZOOM_MAX, ZOOM_MIN } from "../tiempo";
import { PistaFrases } from "./PistaFrases";
import { PistaEscenas } from "./PistaEscenas";
import { PistaVoz } from "./PistaVoz";
import { PistaMusica, PistaMarcas } from "./PistasSimples";

/** Margen izquierdo del contenido de las pistas, en px: el segundo 0 no queda pegado al borde. */
export const MARGEN = 10;
const MIN_SEG = 30;
const MAX_SEG = 90;
const CLAVE_ALTO = "editor.altoLineaDeTiempo";

export const PISTAS = [
  { id: "frases", nombre: "Frases", alto: 40 },
  { id: "escenas", nombre: "Escenas", alto: 56 },
  { id: "voz", nombre: "Voz", alto: 36 },
  { id: "musica", nombre: "Música", alto: 22 },
  { id: "marcas", nombre: "Marcas", alto: 22 },
] as const;
const ALTO_REGLA = 24;

/** Línea de tiempo: herramientas, regla, pistas y playhead. Alto ajustable desde el borde superior. */
export const LineaDeTiempo = () => {
  const { cues, total, zoom, setZoom } = useEditor();
  const [alto, setAlto] = useState(() => Number(localStorage.getItem(CLAVE_ALTO)) || 270);
  const scroll = useRef<HTMLDivElement>(null);
  const fin = Math.max(total, cues.length ? cues[cues.length - 1].end : 0, 10) + 3;
  const ancho = MARGEN * 2 + fin * zoom;

  const ajustar = () => {
    const visible = (scroll.current?.clientWidth ?? 800) - MARGEN * 2 - 8;
    setZoom(visible / fin);
  };

  // tirador del borde superior: arrastrar cambia el alto
  const redimensionar = (e: React.PointerEvent) => {
    const y0 = e.clientY;
    const a0 = alto;
    const mover = (ev: PointerEvent) => setAlto(Math.min(Math.round(window.innerHeight * 0.6), Math.max(150, a0 - (ev.clientY - y0))));
    const soltar = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      setAlto((a) => {
        localStorage.setItem(CLAVE_ALTO, String(a));
        return a;
      });
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
  };

  return (
    <section aria-label="Línea de tiempo" className="relative flex min-h-0 flex-col border-t border-border bg-surface" style={{ height: alto }}>
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Cambiar el alto de la línea de tiempo"
        onPointerDown={redimensionar}
        className="absolute inset-x-0 -top-1 z-10 h-2 cursor-row-resize hover:bg-accent/30"
      />
      <Herramientas onAjustar={ajustar} fin={fin} />

      <div className="grid min-h-0 flex-1 grid-cols-[5.5rem_minmax(0,1fr)] overflow-y-auto">
        <div className="border-r border-border bg-surface">
          <div style={{ height: ALTO_REGLA }} />
          {PISTAS.map((p) => (
            <div key={p.id} style={{ height: p.alto }} className="flex items-center border-t border-border/60 px-3 text-xs text-text-muted">
              {p.nombre}
            </div>
          ))}
        </div>

        <div ref={scroll} className="relative min-w-0 overflow-x-auto overflow-y-hidden bg-canvas">
          <div className="relative" style={{ width: ancho }}>
            <Regla fin={fin} alto={ALTO_REGLA} />
            <div style={{ height: PISTAS[0].alto }} className="relative border-t border-border/60">
              <PistaFrases />
            </div>
            <div style={{ height: PISTAS[1].alto }} className="relative border-t border-border/60">
              <PistaEscenas />
            </div>
            <div style={{ height: PISTAS[2].alto }} className="relative border-t border-border/60">
              <PistaVoz ancho={ancho} alto={PISTAS[2].alto} />
            </div>
            <div style={{ height: PISTAS[3].alto }} className="relative border-t border-border/60">
              <PistaMusica />
            </div>
            <div style={{ height: PISTAS[4].alto }} className="relative border-y border-border/60">
              <PistaMarcas />
            </div>
            <Playhead scroll={scroll} />
          </div>
        </div>
      </div>
    </section>
  );
};

/** Barra de herramientas: ajuste en cadena, duración frente al objetivo y zoom. */
const Herramientas = ({ onAjustar, fin }: { onAjustar: () => void; fin: number }) => {
  const { cues, enCadena, setEnCadena, zoom, setZoom } = useEditor();
  const duracion = cues.length ? cues[cues.length - 1].end : 0;
  const fuera = cues.length > 0 && (duracion < MIN_SEG || duracion > MAX_SEG);
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border px-3 py-1.5 text-xs">
      <button
        type="button"
        aria-pressed={enCadena}
        onClick={() => setEnCadena(!enCadena)}
        title="Al cambiar la duración o el inicio de una frase, o al insertar o quitar una, las siguientes se recorren solas"
        className={`flex items-center gap-1.5 rounded-md border px-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
          enCadena ? "border-accent/60 bg-accent-soft text-text" : "border-border text-text-muted hover:text-text"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        Mover las siguientes
      </button>
      <span className={`tabular-nums ${fuera ? "text-warning" : "text-text-muted"}`} title="El objetivo es de 30 a 90 s, según la idea">
        {duracion.toFixed(1)} s de guion{fuera ? ` · fuera de ${MIN_SEG}–${MAX_SEG} s` : ""}
      </span>

      <div className="ml-auto flex items-center gap-2">
        <button type="button" className="rounded px-1.5 text-base leading-none text-text-muted hover:text-text" onClick={() => setZoom(zoom / 1.25)} aria-label="Alejar" title="Alejar (⌘−)">
          −
        </button>
        <input
          type="range"
          min={ZOOM_MIN}
          max={ZOOM_MAX}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom de la línea de tiempo"
          className="w-28"
        />
        <button type="button" className="rounded px-1.5 text-base leading-none text-text-muted hover:text-text" onClick={() => setZoom(zoom * 1.25)} aria-label="Acercar" title="Acercar (⌘+)">
          +
        </button>
        <button type="button" onClick={onAjustar} className="rounded-md border border-border px-2 py-1 text-text-muted hover:text-text" title={`Ver los ${fin.toFixed(0)} s completos`}>
          Ajustar
        </button>
      </div>
    </div>
  );
};

/** Regla de tiempo: arrastrar o hacer clic mueve el playhead. */
const Regla = ({ fin, alto }: { fin: number; alto: number }) => {
  const { zoom, irASegundo } = useEditor();
  const mayor = pasoDeRegla(zoom);
  const menor = mayor / (mayor >= 10 ? 5 : mayor >= 2 ? 2 : 4);
  const marcas = Array.from({ length: Math.floor(fin / menor) + 1 }, (_, k) => k * menor);

  const buscar = (e: React.PointerEvent<HTMLDivElement>) => {
    const caja = e.currentTarget.getBoundingClientRect();
    const ir = (x: number) => irASegundo(Math.max(0, (x - caja.left - MARGEN) / zoom));
    ir(e.clientX);
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = e.currentTarget;
    const mover = (ev: PointerEvent) => ir(ev.clientX);
    const soltar = () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerup", soltar);
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerup", soltar);
  };

  return (
    <div onPointerDown={buscar} className="relative cursor-col-resize select-none bg-surface" style={{ height: alto }} aria-hidden="true">
      {marcas.map((s) => {
        const esMayor = Math.abs(s / mayor - Math.round(s / mayor)) < 1e-6;
        return (
          <div key={s} className="absolute bottom-0" style={{ left: MARGEN + s * zoom }}>
            <div className={`w-px ${esMayor ? "h-2.5 bg-text-muted/70" : "h-1.5 bg-text-muted/30"}`} />
            {esMayor && <span className="absolute bottom-2.5 left-1 text-[10px] tabular-nums text-text-muted">{minSeg(s)}</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Línea del fotograma actual; durante la reproducción, la vista la sigue. */
const Playhead = ({ scroll }: { scroll: RefObject<HTMLDivElement | null> }) => {
  const { reloj, fps, zoom, reproduciendo } = useEditor();
  const frame = useFrame(reloj);
  const x = MARGEN + (frame / fps) * zoom;

  useEffect(() => {
    const el = scroll.current;
    if (!el || !reproduciendo) return;
    if (x > el.scrollLeft + el.clientWidth - 48 || x < el.scrollLeft) el.scrollLeft = Math.max(0, x - 96);
  }, [x, reproduciendo, scroll]);

  return (
    <div className="pointer-events-none absolute top-0 bottom-0 z-20" style={{ left: x }} aria-hidden="true">
      <div className="absolute top-0 -left-[5px] h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-playhead" />
      <div className="h-full w-px bg-playhead shadow-[0_0_6px_rgba(147,197,253,0.6)]" />
    </div>
  );
};
