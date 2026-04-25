import { Lamp } from "./cafe/iluminacion";
import { Cup, DRINK, Person } from "./cafe/figuras";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { C, W, H } from "../theme";

/**
 * Barra de cafetería ilustrada en capas (2.5D). Cada capa tiene una profundidad;
 * la "cámara" (zoom + paneo) mueve más las capas cercanas que las del fondo.
 */
export type Camera = { zoom: number; x: number; y: number };

export const Layer: React.FC<{ depth: number; cam: Camera; children: React.ReactNode }> = ({ depth, cam, children }) => {
  const s = 1 + (cam.zoom - 1) * depth;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cam.x * depth}px, ${cam.y * depth}px) scale(${s})`,
        transformOrigin: "50% 55%",
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** Distribuye la fila: del frente-izquierda hacia la puerta (fondo-derecha). */
export const queueLayout = (n: number) =>
  Array.from({ length: n }, (_, k) => {
    const t = n === 1 ? 0 : k / (n - 1);
    return {
      x: interpolate(t, [0, 1], [95, 905]),
      y: interpolate(t, [0, 1], [1060, 905]) + (k % 2) * 22,
      s: interpolate(t, [0, 1], [1.08, 0.66]),
    };
  });

export const CafeScene: React.FC<{ cam: Camera; queue?: number; dim?: number; night?: boolean }> = ({ cam, queue = 9, dim = 0, night = false }) => {
  const f = useCurrentFrame();
  const people = queueLayout(queue);
  const steam = (k: number) => {
    const t = ((f + k * 22) % 66) / 66;
    return { o: Math.sin(t * Math.PI) * 0.45, y: -t * 70 };
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.wallDeep, overflow: "hidden" }}>
      {/* 0 · pared y luz */}
      <Layer depth={0.15} cam={cam}>
        <defs>
          <radialGradient id="lampGlow">
            <stop offset="0%" stopColor={C.glow} stopOpacity={0.55} />
            <stop offset="60%" stopColor={C.glow} stopOpacity={0.08} />
            <stop offset="100%" stopColor={C.glow} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.wallDeep} />
            <stop offset="70%" stopColor={C.wall} />
            <stop offset="100%" stopColor={C.wallLight} />
          </linearGradient>
          <linearGradient id="doorLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night ? "#1F2A44" : "#FFE6C2"} />
            <stop offset="100%" stopColor={night ? "#3A3550" : "#F2B97E"} />
          </linearGradient>
        </defs>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#wallG)" />
        {/* lambrín */}
        {Array.from({ length: 16 }, (_, k) => (
          <rect key={k} x={-120 + k * 90} y={1000} width={4} height={400} fill="#000" opacity={0.12} />
        ))}
        {/* puerta al fondo, con luz de la calle */}
        <rect x={845} y={560} width={210} height={520} rx={10} fill={C.wallDeep} />
        <rect x={862} y={578} width={176} height={502} rx={6} fill="url(#doorLight)" />
        <rect x={862} y={578} width={176} height={150} fill="#fff" opacity={night ? 0.06 : 0.25} />
        {night && <circle cx={990} cy={640} r={18} fill="#F3E7C9" opacity={0.85} />}
        {!night && <path d="M862 1080 L1038 1080 L1180 1300 L760 1300 Z" fill="#FFD9A8" opacity={0.08} />}
        {/* pizarrón de menú */}
        <g transform="translate(70 470)">
          <rect width={300} height={400} rx={18} fill="#6A3A27" />
          <rect x={22} y={22} width={256} height={356} rx={10} fill="#EFE3D8" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <rect key={k} x={56} y={70 + k * 48} width={k % 2 ? 190 : 150} height={14} rx={7} fill="#6B5048" opacity={0.75} />
          ))}
        </g>
        {/* repisa con frascos */}
        <rect x={420} y={640} width={400} height={18} rx={4} fill={C.wood} />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} transform={`translate(${450 + k * 74} ${560})`}>
            <rect width={52} height={80} rx={10} fill={["#E9D6C4", "#C98A5C", "#9B7BC4", "#7CC46A", "#F2B526"][k]} opacity={0.85} />
            <rect y={-12} width={52} height={16} rx={5} fill={C.lamp} />
          </g>
        ))}
      </Layer>

      {/* 1 · lámparas colgantes */}
      <Layer depth={0.3} cam={cam}>
        <Lamp x={300} len={420} f={f} phase={0} />
        <Lamp x={720} len={330} f={f} phase={1.4} />
      </Layer>

      {/* 2 · barra trasera con cafetera */}
      <Layer depth={0.45} cam={cam}>
        <rect x={-100} y={840} width={1300} height={34} fill={C.counterEdge} />
        <rect x={-100} y={874} width={1300} height={160} fill={C.counterShadow} />
        <g transform="translate(560 690)">
          <rect x={0} y={20} width={230} height={150} rx={18} fill="#C9C1B8" />
          <rect x={0} y={20} width={230} height={40} rx={14} fill="#E5DFD8" />
          <rect x={36} y={86} width={60} height={22} rx={6} fill="#3A2A26" />
          <rect x={136} y={86} width={60} height={22} rx={6} fill="#3A2A26" />
          <circle cx={200} cy={44} r={10} fill={C.caramel} />
          {[0, 1, 2].map((k) => {
            const s = steam(k);
            return (
              <path
                key={k}
                d={`M${66 + k * 50} ${14 + s.y} q -10 -16 0 -32 q 10 -16 0 -32`}
                stroke="#fff"
                strokeWidth={8}
                strokeLinecap="round"
                fill="none"
                opacity={s.o}
              />
            );
          })}
        </g>
      </Layer>

      {/* 3 · la fila hasta la puerta */}
      <Layer depth={0.65} cam={cam}>
        {people
          .map((p, k) => ({ ...p, k }))
          .reverse()
          .map((p) => (
            <Person key={p.k} i={p.k} x={p.x} y={p.y} s={p.s} f={f} />
          ))}
      </Layer>

      {/* 4 · barra frontal (2.5D: cubierta en perspectiva + frente de madera) */}
      <Layer depth={1} cam={cam}>
        <defs>
          <linearGradient id="topG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.counterTop} />
            <stop offset="100%" stopColor={C.counterEdge} />
          </linearGradient>
          <linearGradient id="frontG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.counterFront} />
            <stop offset="100%" stopColor="#4E2619" />
          </linearGradient>
        </defs>
        <path d={`M-60 1300 L${W + 60} 1240 L${W + 120} 1420 L-120 1470 Z`} fill="url(#topG)" />
        <path d={`M-120 1470 L${W + 120} 1420 L${W + 120} 1436 L-120 1488 Z`} fill="#E2A678" />
        <path d={`M-120 1488 L${W + 120} 1436 L${W + 120} ${H + 40} L-120 ${H + 40} Z`} fill="url(#frontG)" />
        {Array.from({ length: 9 }, (_, k) => (
          <line key={k} x1={-120} y1={1560 + k * 48} x2={W + 120} y2={1510 + k * 48} stroke="#000" strokeOpacity={0.1} strokeWidth={3} />
        ))}
        <path d={`M-60 1300 L${W + 60} 1240 L${W + 60} 1252 L-60 1312 Z`} fill="#fff" opacity={0.12} />
        {/* pedidos listos sobre la barra */}
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <ellipse cx={120 + k * 92} cy={1392 - k * 5} rx={40} ry={9} fill="#000" opacity={0.2} />
            <Cup x={120 + k * 92} y={1346 - k * 5} s={0.92} d={DRINK[(k + 2) % DRINK.length]} />
          </g>
        ))}
        {/* bote de propinas */}
        <g transform="translate(905 1290)">
          <ellipse cx={0} cy={92} rx={58} ry={12} fill="#000" opacity={0.2} />
          <path d="M-50 0 L50 0 L46 86 Q45 94 36 94 L-36 94 Q-45 94 -46 86 Z" fill="#F6EDE6" opacity={0.28} />
          <rect x={-54} y={-10} width={108} height={14} rx={7} fill={C.ink} />
          <rect x={-30} y={30} width={60} height={34} rx={6} fill={C.caramel} />
          <circle cx={-18} cy={78} r={10} fill="#E0B25A" />
          <circle cx={6} cy={82} r={10} fill="#C9A04C" />
        </g>
      </Layer>

      {/* atenuado para cuando el teléfono toma el centro */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 55%, rgba(30,14,10,${0.25 * dim}) 0%, rgba(30,14,10,${0.7 * dim}) 75%)`,
        }}
      />
      {/* viñeta permanente */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(20,8,6,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

export const ease = Easing.bezier(0.33, 0, 0.2, 1);
