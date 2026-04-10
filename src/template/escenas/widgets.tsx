import React from "react";
import { ease } from "./piezas";

// Widgets de dato: píldora de etiqueta, medidor que se llena y reloj día/noche.
// Se colocan siempre en la misma zona (abajo al centro) para que el video sea consistente.

export type Widget =
  | { tipo: "pildora"; texto: string; valor?: string }
  | { tipo: "medidor"; etiqueta: string; de: number; a: number }
  | { tipo: "reloj"; desde: number; hasta: number };

const CAJA = { x: 540, y: 1450 };

export const Widget: React.FC<{ widget: Widget; t: number; dur: number }> = ({ widget, t, dur }) => {
  if (widget.tipo === "pildora") return <Pildora {...widget} t={t} />;
  if (widget.tipo === "medidor") return <Medidor {...widget} t={t} />;
  return <Reloj {...widget} t={t} dur={dur} />;
};

const Pildora: React.FC<{ texto: string; valor?: string; t: number }> = ({ texto, valor, t }) => {
  const ancho = 60 + texto.length * 27 + (valor ? valor.length * 27 + 36 : 0);
  const e = ease(t / 0.4);
  return (
    <g transform={`translate(${CAJA.x} ${CAJA.y}) scale(${0.85 + 0.15 * e}) translate(${-CAJA.x} ${-CAJA.y})`} opacity={e}>
      <rect x={CAJA.x - ancho / 2} y={CAJA.y - 44} width={ancho} height={88} rx={44} fill="#1F0E08" fillOpacity={0.85} stroke="#C98A5C" strokeWidth={3} />
      <text x={CAJA.x} y={CAJA.y + 14} textAnchor="middle" fontSize={44} fontWeight={700} fontFamily="Poppins, sans-serif" fill="#FBF4EC">
        {texto}
        {valor && <tspan fill="#E8A86B">{"  " + valor}</tspan>}
      </text>
    </g>
  );
};

const Medidor: React.FC<{ etiqueta: string; de: number; a: number; t: number }> = ({ etiqueta, de, a, t }) => {
  const ancho = 640;
  const p = ease((t - 0.3) / 1.8);
  const nivel = de + (a - de) * p;
  const x0 = CAJA.x - ancho / 2;
  return (
    <g>
      <text x={CAJA.x} y={CAJA.y - 50} textAnchor="middle" fontSize={40} fontWeight={600} fontFamily="Poppins, sans-serif" fill="#FBF4EC" opacity={ease(t / 0.4)}>
        {etiqueta}
      </text>
      <rect x={x0} y={CAJA.y} width={ancho} height={34} rx={17} fill="#2A1210" stroke="#C98A5C" strokeWidth={3} />
      <rect x={x0 + 4} y={CAJA.y + 4} width={Math.max(0, (ancho - 8) * nivel)} height={26} rx={13} fill="#E8A86B" />
    </g>
  );
};

const Reloj: React.FC<{ desde: number; hasta: number; t: number; dur: number }> = ({ desde, hasta, t, dur }) => {
  const r = 170;
  const hora = desde + (hasta - desde) * ease(t / Math.max(1, dur - 0.6));
  const ang = (hora / 24) * 360;
  const h = Math.floor(hora) % 24;
  const m = Math.round((hora - Math.floor(hora)) * 60) % 60;
  const dia = h >= 7 && h < 19;
  const punta = (deg: number, len: number) => [CAJA.x + Math.sin((deg * Math.PI) / 180) * len, CAJA.y - Math.cos((deg * Math.PI) / 180) * len];
  const [hx, hy] = punta(ang, r * 0.7);
  const etiqueta = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return (
    <g>
      <circle cx={CAJA.x} cy={CAJA.y} r={r} fill={dia ? "#F6EDE6" : "#1A2740"} stroke="#C98A5C" strokeWidth={8} />
      <line x1={CAJA.x} y1={CAJA.y} x2={hx} y2={hy} stroke={dia ? "#2A1210" : "#F3E7C9"} strokeWidth={12} strokeLinecap="round" />
      <circle cx={CAJA.x} cy={CAJA.y} r={12} fill="#C98A5C" />
      <text x={CAJA.x} y={CAJA.y + r + 70} textAnchor="middle" fontSize={44} fontWeight={700} fontFamily="Poppins, sans-serif" fill="#FBF4EC">
        {etiqueta}
      </text>
    </g>
  );
};
