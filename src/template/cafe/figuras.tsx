import React from "react";
import { C } from "../../theme";

export const SKIN = ["#F0CFAE", "#C98E62", "#8A5638", "#E2B48C", "#A56C49", "#F3D9C0", "#6E432B", "#D6A27A", "#B98058"];
export const SHIRT = ["#6B5650", "#C7774B", "#E9E0D6", "#3A2A26", "#8C6F5F", "#B65A45", "#5F6B57", "#D9B48A", "#4E3B57"];
export const HAIR = ["#2B1A14", "#5A3624", "#1C1210", "#8A5A3A", "#2B1A14", "#C9A27A", "#1C1210", "#3E271C", "#6B4A35"];
export const DRINK = [
  { fill: "#9B7BC4", pearls: true }, // taro
  { fill: "#7CC46A", pearls: false }, // matcha
  { fill: "#F2B526", pearls: true }, // mango
  { fill: "#EC6F93", pearls: true }, // fresa
  { fill: "#D9B48A", pearls: false }, // latte
];

export const Cup: React.FC<{ x: number; y: number; s?: number; d: (typeof DRINK)[number] }> = ({ x, y, s = 1, d }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-3} y={-78} width={7} height={60} rx={3} fill={C.ink} transform="rotate(8)" />
    <path d="M-30 -30 L30 -30 L24 40 Q23 46 17 46 L-17 46 Q-23 46 -24 40 Z" fill={d.fill} />
    <path d="M-30 -30 L30 -30 L29.2 -20 L-29.2 -20 Z" fill="#fff" opacity={0.18} />
    <rect x={-34} y={-38} width={68} height={10} rx={5} fill={C.ink} />
    <path d="M-20 -24 L-16 36" stroke="#fff" strokeWidth={5} opacity={0.16} strokeLinecap="round" />
    {d.pearls && (
      <g fill={C.ink}>
        <circle cx={-11} cy={33} r={6} />
        <circle cx={2} cy={36} r={6} />
        <circle cx={14} cy={31} r={6} />
      </g>
    )}
  </g>
);

export const Person: React.FC<{ i: number; x: number; y: number; s: number; f: number }> = ({ i, x, y, s, f }) => {
  const bob = Math.sin(f / 17 + i * 1.7) * 4;
  const tilt = Math.sin(f / 41 + i) * 2.5;
  const skin = SKIN[i % SKIN.length];
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      {/* sombra suave en el piso */}
      <ellipse cx={0} cy={250} rx={95} ry={18} fill="#000" opacity={0.18} />
      {/* cuerpo */}
      <path d="M-82 250 L-82 70 Q-82 -10 0 -10 Q82 -10 82 70 L82 250 Z" fill={SHIRT[i % SHIRT.length]} />
      <path d="M-82 250 L-82 70 Q-82 -10 0 -10 L0 250 Z" fill="#000" opacity={0.07} />
      {/* cabeza */}
      <g transform={`rotate(${tilt} 0 -60)`}>
        <rect x={-16} y={-40} width={32} height={34} fill={skin} />
        <circle cx={0} cy={-88} r={56} fill={skin} />
        <circle cx={-18} cy={-100} r={44} fill="#fff" opacity={0.06} />
        {i % 3 !== 2 && <path d="M-57 -92 Q-55 -150 0 -146 Q57 -150 57 -92 Q40 -122 0 -122 Q-40 -122 -57 -92 Z" fill={HAIR[i % HAIR.length]} />}
      </g>
      {/* brazo + bebida */}
      <path d="M58 40 Q78 110 40 140" stroke={SHIRT[i % SHIRT.length]} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d="M58 40 Q78 110 40 140" stroke="#000" strokeOpacity={0.12} strokeWidth={30} strokeLinecap="round" fill="none" />
      <Cup x={22} y={128} s={0.95} d={DRINK[i % DRINK.length]} />
      <circle cx={44} cy={140} r={15} fill={skin} />
    </g>
  );
};
