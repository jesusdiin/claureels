import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../theme";
import { useColores } from "../marca";

import { clamp } from "./clamp";

/** Dato grande ("16 s") en disco de tinta con número caramelo. */
export const StatBadge: React.FC<{ from: number; until: number; value: string; unit: string; caption: string }> = ({
  from,
  until,
  value,
  unit,
  caption,
}) => {
  const c = useColores();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = from * fps;
  if (frame < f0 - 1) return null;
  const s = spring({ frame: frame - f0, fps, config: { damping: 11, stiffness: 120 } });
  const cap = spring({ frame: frame - f0 - 10, fps, config: { damping: 16 } });
  const out = interpolate(frame, [until * fps - 8, until * fps], [1, 0], clamp);
  // el número cuenta hacia arriba si es numérico
  const n = Number(value);
  const shown = Number.isFinite(n) ? Math.round(interpolate(frame, [f0, f0 + 18], [0, n], clamp)) : value;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <div
        style={{
          width: 520,
          height: 520,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 30%, #4A2420 0%, ${c.tinta} 60%)`,
          boxShadow: "0 30px 80px rgba(10,3,2,0.6), inset 0 0 0 4px rgba(201,138,92,0.45)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${s})`,
          marginTop: 120,
          fontFamily: FONT,
        }}
      >
        <div style={{ color: c.acento, fontWeight: 700, fontSize: 210, lineHeight: 1, letterSpacing: -6 }}>
          {shown}
          <span style={{ fontSize: 110, marginLeft: 14 }}>{unit}</span>
        </div>
        <div
          style={{
            marginTop: 6,
            color: c.textoClaro,
            fontWeight: 500,
            fontSize: 27,
            whiteSpace: "nowrap",
            opacity: cap,
            transform: `translateY(${(1 - cap) * 12}px)`,
          }}
        >
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};
