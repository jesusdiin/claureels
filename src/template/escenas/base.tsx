import { ease } from "../CafeScene";
import { Pieza } from "./piezas";
import { Widget } from "./widgets";
import React from "react";
import type { Widget as WidgetT } from "./widgets";

export type EscenaProps = { t: number; dur: number; objeto?: string; widget?: WidgetT };

export type Camara = "paneo" | "zoom" | "subida";
export type Entrada = "caer" | "subir" | "crecer" | "deslizar";

export type MarcoProps = {
  id: string;
  fondo: [string, string];
  t: number;
  dur: number;
  camara: Camara;
  entrada: Entrada;
  objeto?: string;
  widget?: WidgetT;
  objetoS: number;
  objetoY: number;
  capas: React.ReactNode;
  frente?: React.ReactNode;
};

/** Movimiento de cámara sobre el conjunto (fondo, apoyos y objeto). */
export const transformaCamara = (camara: Camara, t: number, dur: number) => {
  const p = Math.min(1, Math.max(0, t / Math.max(1, dur)));
  if (camara === "zoom") return `translate(540 960) scale(${1 + 0.08 * p}) translate(-540 -960)`;
  if (camara === "subida") return `translate(0 ${60 - 120 * p})`;
  return `translate(${-40 + 80 * p} 0)`;
};

/** Cómo entra el objeto héroe: caer, subir, crecer o deslizar. */
export const transformaEntrada = (entrada: Entrada, t: number) => {
  const e = ease(t / 0.9);
  if (entrada === "caer") return `translate(0 ${-(1 - e) * 320})`;
  if (entrada === "subir") return `translate(0 ${(1 - e) * 320})`;
  if (entrada === "deslizar") return `translate(${(1 - e) * 360} 0)`;
  return `translate(540 900) scale(${0.55 + 0.45 * e}) translate(-540 -900)`;
};

export const Marco: React.FC<MarcoProps> = (p) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`fondo-${p.id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.fondo[0]} />
        <stop offset="1" stopColor={p.fondo[1]} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill={`url(#fondo-${p.id})`} />
    <g transform={transformaCamara(p.camara, p.t, p.dur)}>
      {p.capas}
      {p.objeto && (
        <g transform={transformaEntrada(p.entrada, p.t)}>
          <Pieza nombre={p.objeto} k={p.id} t={p.t} x={540 - 200 * p.objetoS} y={p.objetoY} s={p.objetoS} />
        </g>
      )}
    </g>
    {p.frente}
    {p.widget && <Widget widget={p.widget} t={p.t} dur={p.dur} />}
  </svg>
);

/** Partículas que caen en bucle: gotas, hielo o granos durante toda la frase. */
export const Lluvia: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; y1: number; velocidad: number; render: (i: number, x: number, y: number) => React.ReactNode }> = ({ t, n, x0, x1, y0, y1, velocidad, render }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const fase = (t * velocidad + i / n) % 1;
      const x = x0 + ((i * 137) % (x1 - x0));
      const y = y0 + fase * (y1 - y0);
      return <React.Fragment key={i}>{render(i, x, y)}</React.Fragment>;
    })}
  </g>
);
