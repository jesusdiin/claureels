import { Base } from "./base";
import { ease } from "../../CafeScene";
import React from "react";

export const GLASS = "M 90 60 L 310 60 L 292 350 Q 290 362 276 362 L 124 362 Q 110 362 108 350 Z";

export const VASOS: Record<string, { liquido: string; espuma?: string; espumaAlto?: number; nivel: number; pulpa?: "perlas" | "hielo"; popote?: boolean }> = {
  espresso: { liquido: "#4A2415", espuma: "#C98A4E", espumaAlto: 9, nivel: 250 },
  latte: { liquido: "#C68B5A", espuma: "#F5E6D0", espumaAlto: 56, nivel: 150 },
  boba: { liquido: "#C58D55", nivel: 120, pulpa: "perlas", popote: true },
  "cold-brew": { liquido: "#3A1D10", nivel: 130, pulpa: "hielo" },
};

export const Vaso: React.FC<Base & { variante: string }> = ({ x, y, s, k, t, variante }) => {
  const v = VASOS[variante] ?? VASOS.latte;
  const p = ease(t / 1.2);
  const nivel = 362 - (362 - v.nivel) * p;
  const clip = `vaso-clip-${k}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={clip}>
          <path d={GLASS} />
        </clipPath>
      </defs>
      <ellipse cx={200} cy={372} rx={132} ry={14} fill="#000" opacity={0.35} />
      <g clipPath={`url(#${clip})`}>
        <rect x={0} y={nivel} width={400} height={400} fill={v.liquido} />
        {v.espuma && <rect x={0} y={nivel - (v.espumaAlto ?? 0) * p} width={400} height={(v.espumaAlto ?? 0) * p} fill={v.espuma} />}
        {v.pulpa === "perlas" &&
          [[128, 332], [158, 340], [188, 330], [218, 340], [248, 332], [173, 306], [203, 312], [233, 304]].map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={13} fill="#1F0E08" opacity={p} />
          ))}
        {v.pulpa === "hielo" &&
          [[130, 200], [200, 230], [250, 180]].map(([px, py], i) => (
            <rect key={i} x={px} y={py} width={58} height={58} rx={12} fill="#FFFFFF" opacity={0.28 * p} transform={`rotate(${i * 12 - 10} ${px + 29} ${py + 29})`} />
          ))}
      </g>
      <path d={GLASS} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
      <ellipse cx={200} cy={60} rx={110} ry={9} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={4} />
      <path d="M 124 100 L 142 300" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={11} strokeLinecap="round" />
      {v.popote && <path d="M 240 60 L 262 -40" stroke="#E94B6E" strokeWidth={14} strokeLinecap="round" />}
    </g>
  );
};
