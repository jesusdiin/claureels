import { Base } from "./base";
import { ease } from "../../CafeScene";
import React from "react";

export const Grano: React.FC<Base> = ({ x, y, s, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`grano-${k}`} cx="0.38" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#A86A3C" />
        <stop offset="1" stopColor="#2C160B" />
      </radialGradient>
    </defs>
    <ellipse cx={204} cy={372} rx={120} ry={14} fill="#000" opacity={0.35} />
    <ellipse cx={200} cy={200} rx={122} ry={162} transform="rotate(-18 200 200)" fill={`url(#grano-${k})`} />
    <path d="M 200 44 C 146 150 254 250 200 356" stroke="#1E0E06" strokeWidth={18} fill="none" strokeLinecap="round" />
    <ellipse cx={150} cy={130} rx={26} ry={44} transform="rotate(-18 150 130)" fill="#FFFFFF" opacity={0.14} />
  </g>
);

export const Hoja: React.FC<Base> = ({ x, y, s, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <linearGradient id={`hoja-${k}`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#3F6A3A" />
        <stop offset="1" stopColor="#9CC47E" />
      </linearGradient>
    </defs>
    <ellipse cx={200} cy={372} rx={110} ry={12} fill="#000" opacity={0.35} />
    <path d="M 60 340 C 30 190 110 50 344 50 C 356 220 270 344 60 340 Z" fill={`url(#hoja-${k})`} />
    <path d="M 74 328 L 322 72" stroke="#2F4F2A" strokeWidth={8} strokeLinecap="round" />
    {[[140, 270, -40], [190, 220, -40], [240, 170, -40], [150, 240, 30], [200, 190, 30], [250, 140, 30]].map(([vx, vy, a], i) => (
      <path key={i} d={`M ${vx} ${vy} l 46 0`} stroke="#2F4F2A" strokeWidth={4} strokeLinecap="round" transform={`rotate(${a} ${vx} ${vy})`} opacity={0.6} />
    ))}
  </g>
);

export const Molecula: React.FC<Base> = ({ x, y, s, t }) => {
  const esferas: [number, number, number, string][] = [
    [120, 140, 62, "#D9A06B"],
    [280, 120, 50, "#8A4E33"],
    [210, 268, 72, "#C98A5C"],
    [306, 306, 38, "#8A4E33"],
  ];
  const enlaces: [number, number, number, number][] = [
    [120, 140, 280, 120],
    [120, 140, 210, 268],
    [280, 120, 210, 268],
    [210, 268, 306, 306],
  ];
  const giro = t * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(giro) * 4} 200 200)`}>
      <ellipse cx={200} cy={380} rx={120} ry={12} fill="#000" opacity={0.3} />
      {enlaces.map(([ax, ay, bx, by], i) => (
        <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="#F6EDE6" strokeWidth={12} strokeLinecap="round" opacity={ease(t / 0.8)} />
      ))}
      {esferas.map(([cx, cy, r, c], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill={c} />
          <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.35} />
        </g>
      ))}
    </g>
  );
};

export const Cerebro: React.FC<Base> = ({ x, y, s, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`cer-${k}`} cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#F0A8A6" />
        <stop offset="1" stopColor="#A9575C" />
      </radialGradient>
    </defs>
    <ellipse cx={200} cy={378} rx={120} ry={12} fill="#000" opacity={0.35} />
    <ellipse cx={150} cy={190} rx={118} ry={140} fill={`url(#cer-${k})`} />
    <ellipse cx={250} cy={190} rx={118} ry={140} fill={`url(#cer-${k})`} />
    {[
      "M 80 160 Q 120 130 150 170 T 200 200",
      "M 90 230 Q 130 210 160 250 T 210 270",
      "M 320 160 Q 280 130 250 170 T 200 200",
      "M 310 230 Q 270 210 240 250 T 190 270",
      "M 150 90 Q 170 120 150 150",
      "M 250 90 Q 230 120 250 150",
    ].map((d, i) => (
      <path key={i} d={d} stroke="#7E3D43" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
    ))}
    <path d="M 200 58 L 200 330" stroke="#7E3D43" strokeWidth={10} strokeLinecap="round" />
  </g>
);

export const Luna: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`luna-${k}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFF6DC" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FFF6DC" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={200} cy={200} r={230} fill={`url(#luna-${k})`} opacity={0.6 + 0.3 * Math.sin(t * 1.5)} />
    <path d="M 230 56 A 150 150 0 1 0 344 296 A 124 124 0 0 1 230 56 Z" fill="#F3E7C9" />
    <circle cx={300} cy={110} r={7} fill="#F3E7C9" opacity={0.8} />
    <circle cx={332} cy={170} r={5} fill="#F3E7C9" opacity={0.6} />
  </g>
);
