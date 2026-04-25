import React from "react";
import { C } from "../../theme";

export const Lamp: React.FC<{ x: number; len: number; f: number; phase: number; glow?: number }> = ({ x, len, f, phase, glow = 1 }) => {
  const sway = Math.sin(f / 50 + phase) * 1.2;
  return (
    <g transform={`rotate(${sway} ${x} 0)`}>
      <line x1={x} y1={0} x2={x} y2={len} stroke={C.lamp} strokeWidth={5} />
      <ellipse cx={x} cy={len + 170} rx={260} ry={300} fill="url(#lampGlow)" opacity={0.55 * glow} />
      <path d={`M${x - 26} ${len} L${x + 26} ${len} L${x + 70} ${len + 62} L${x - 70} ${len + 62} Z`} fill={C.lamp} />
      <path d={`M${x - 26} ${len} L${x} ${len} L${x - 18} ${len + 62} L${x - 70} ${len + 62} Z`} fill="#fff" opacity={0.05} />
      <circle cx={x} cy={len + 74} r={22} fill={C.glow} />
    </g>
  );
};
