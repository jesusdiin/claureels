import { Base } from "./base";
import { ease } from "../../CafeScene";
import React from "react";

export const Vapor: React.FC<{ x: number; y: number; t: number; alto?: number; n?: number }> = ({ x, y, t, alto = 140, n = 3 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const fase = (t * 0.5 + i / n) % 1;
      const dx = (i - (n - 1) / 2) * 26;
      return (
        <path
          key={i}
          d={`M ${x + dx} ${y} q 14 -${alto * 0.25} 0 -${alto * 0.5} t 0 -${alto * 0.5}`}
          stroke="#F6EDE6"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.5 * Math.sin(fase * Math.PI)}
          transform={`translate(0 ${-fase * 50})`}
        />
      );
    })}
  </g>
);

export const ColdBrew: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <clipPath id={`cb-clip-${k}`}>
        <rect x={120} y={120} width={160} height={240} rx={34} />
      </clipPath>
    </defs>
    <ellipse cx={200} cy={372} rx={132} ry={14} fill="#000" opacity={0.35} />
    <rect x={120} y={120} width={160} height={240} rx={34} fill="#FFFFFF" opacity={0.1} />
    <g clipPath={`url(#cb-clip-${k})`}>
      <rect x={120} y={176} width={160} height={190} fill="#3A1D10" />
      <rect x={120} y={176} width={160} height={10} fill="#6A3D22" opacity={0.7} />
      <rect x={150} y={220} width={18} height={70} rx={9} fill="#FFFFFF" opacity={0.12} />
    </g>
    <rect x={120} y={120} width={160} height={240} rx={34} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
    <rect x={136} y={66} width={128} height={56} rx={14} fill="#8A8F96" />
    <rect x={142} y={72} width={116} height={12} rx={6} fill="#C4C9CF" opacity={0.7} />
    {[0, 1, 2].map((i) => {
      const p = (t * 0.8 + i / 3) % 1;
      return <ellipse key={i} cx={200} cy={126 + p * 44} rx={5} ry={8} fill="#6A3D22" opacity={1 - p} />;
    })}
  </g>
);

export const Prensa: React.FC<Base> = ({ x, y, s, k, t }) => {
  const bajada = ease(t / 1.2);
  const piston = 150 + bajada * 80;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={200} cy={372} rx={130} ry={14} fill="#000" opacity={0.35} />
      <rect x={106} y={330} width={188} height={30} rx={12} fill="#2A1210" />
      <rect x={130} y={130} width={140} height={200} rx={18} fill="#FFFFFF" opacity={0.12} />
      <path d="M 130 250 L 270 250 L 270 312 Q 270 330 252 330 L 148 330 Q 130 330 130 312 Z" fill="#3A1D10" />
      <rect x={130} y={130} width={140} height={200} rx={18} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
      <line x1={200} y1={36} x2={200} y2={piston} stroke="#8A8F96" strokeWidth={12} strokeLinecap="round" />
      <rect x={146} y={piston} width={108} height={14} rx={7} fill="#C4C9CF" />
      <rect x={150} y={18} width={100} height={26} rx={13} fill="#2A1210" />
      <rect x={122} y={112} width={156} height={14} rx={7} fill="#C4C9CF" opacity={0.8} />
      <rect x={146} y={150} width={14} height={120} rx={7} fill="#FFFFFF" opacity={0.3} />
    </g>
  );
};

export const TazaCafe: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={200} cy={348} rx={164} ry={30} fill="#E8DCCB" />
    <ellipse cx={200} cy={352} rx={150} ry={20} fill="#D6C7B0" opacity={0.6} />
    <path d="M 310 190 Q 366 186 360 240 Q 354 290 296 282" fill="none" stroke="#F6EDE6" strokeWidth={24} strokeLinecap="round" />
    <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" fill="#F6EDE6" />
    <path d="M 98 170 Q 200 200 302 170" fill="none" stroke="#E4D3BA" strokeWidth={6} />
    <ellipse cx={200} cy={150} rx={110} ry={24} fill="#5A2E1A" />
    <path d="M 200 150 C 180 132 150 140 150 152 C 150 166 186 170 200 158 C 214 170 250 166 250 152 C 250 140 220 132 200 150 Z" fill="#F5E6D0" opacity={0.9} />
    {[0, 1].map((i) => (
      <path key={i} d={`M ${170 + i * 60} 110 q 12 -30 0 -60`} stroke="#F6EDE6" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.35 + 0.2 * Math.sin(t * 2 + i)} />
    ))}
  </g>
);

export const Hielo: React.FC<Base> = ({ x, y, s, k, t }) => {
  const cubos: [number, number, number, number][] = [[80, 190, 120, -6], [190, 110, 130, 8], [215, 270, 104, 14]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={200} cy={372} rx={130} ry={14} fill="#000" opacity={0.3} />
      {cubos.map(([cx, cy, l, r], i) => (
        <g key={i} transform={`translate(0 ${Math.sin(t * 1.6 + i) * 6}) rotate(${r} ${cx + l / 2} ${cy + l / 2})`}>
          <rect x={cx} y={cy} width={l} height={l} rx={18} fill="#DDF3F7" opacity={0.78} stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={4} />
          <rect x={cx + 14} y={cy + 14} width={l * 0.4} height={l * 0.18} rx={8} fill="#FFFFFF" opacity={0.7} />
          <rect x={cx + l * 0.55} y={cy + l * 0.6} width={l * 0.3} height={l * 0.12} rx={6} fill="#7FC7D8" opacity={0.5} />
        </g>
      ))}
    </g>
  );
};

export const Tetera: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={200} cy={352} rx={150} ry={18} fill="#000" opacity={0.35} />
    <path d="M 290 222 Q 352 178 374 102" stroke="#2F5A3A" strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d="M 110 200 Q 56 200 66 262 Q 76 302 112 282" stroke="#2F5A3A" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M 110 230 Q 110 130 200 130 Q 290 130 290 230 Q 290 330 200 330 Q 110 330 110 230 Z" fill="#2F5A3A" />
    <path d="M 124 220 Q 200 240 276 220" fill="none" stroke="#8DB36B" strokeWidth={5} opacity={0.6} />
    <ellipse cx={200} cy={124} rx={30} ry={12} fill="#1F3A26" />
    <circle cx={200} cy={104} r={11} fill="#1F3A26" />
    {[0, 1].map((i) => (
      <path key={i} d={`M ${176 + i * 48} 90 q 12 -28 0 -56`} stroke="#F6EDE6" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.3 + 0.2 * Math.sin(t * 2 + i)} />
    ))}
  </g>
);

/** Taza con capas: el café oscuro abajo, la leche al centro y la espuma que se aclara con el tiempo. */
export const CappuccinoCapas: React.FC<Base> = ({ x, y, s, k, t }) => {
  const p = ease(t / 1.6);
  const colorEspuma = p < 0.5 ? "#6B4327" : p < 0.85 ? "#B88A5C" : "#E8D2B0";
  const alturaEspuma = 46 + 20 * p;
  const clip = `cap-clip-${k}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={clip}>
          <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" />
        </clipPath>
      </defs>
      <ellipse cx={200} cy={352} rx={164} ry={28} fill="#000" opacity={0.3} />
      <path d="M 310 190 Q 366 186 360 240 Q 354 290 296 282" fill="none" stroke="#F6EDE6" strokeWidth={24} strokeLinecap="round" />
      <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" fill="#F6EDE6" />
      <g clipPath={`url(#${clip})`}>
        <rect x={80} y={230} width={240} height={100} fill="#4A2715" />
        <rect x={80} y={190} width={240} height={60 * p + 20} fill="#9C6D44" opacity={0.85} />
        <rect x={80} y={150} width={240} height={alturaEspuma} fill={colorEspuma} />
      </g>
      <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={4} />
      <ellipse cx={200} cy={150} rx={110} ry={22} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={4} />
    </g>
  );
};

/** Capucha simple: forma geométrica café, sin rostro ni cuerpo. */
export const Capucha: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.8) * 1.5} 200 340)`}>
    <ellipse cx={200} cy={352} rx={120} ry={14} fill="#000" opacity={0.3} />
    <path d="M 90 340 Q 90 120 200 80 Q 310 120 310 340 Z" fill="#6B3B20" />
    <path d="M 150 330 Q 200 170 250 330 Z" fill="#2A1210" />
    <path d="M 110 320 Q 118 160 180 110" fill="none" stroke="#FFFFFF" strokeOpacity={0.15} strokeWidth={10} strokeLinecap="round" />
  </g>
);
