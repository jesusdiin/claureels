import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../theme";
import { useColores } from "../marca";

import type { DataLabel as DL } from "../types";
import { clamp } from "./clamp";

/** Etiqueta de datos: pastilla en tinta, texto crema y número en caramelo. */
export const DataLabel: React.FC<{ label: DL }> = ({ label }) => {
  const c = useColores();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inF = label.at * fps;
  const outF = label.until * fps;
  if (frame < inF - 1 || frame > outF + 10) return null;
  const s = spring({ frame: frame - inF, fps, config: { damping: 13, stiffness: 170 } });
  const out = interpolate(frame, [outF, outF + 8], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: (label.y ?? 500) - 44,
          height: 88,
          padding: "0 38px",
          borderRadius: 44,
          background: c.tinta,
          boxShadow: "0 14px 30px rgba(15,5,3,0.45), inset 0 0 0 2px rgba(201,138,92,0.35)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 40,
          color: c.textoClaro,
          transform: `translateY(${(1 - s) * 30}px) scale(${0.7 + 0.3 * s})`,
          opacity: Math.min(s * 1.4, 1) * out,
          whiteSpace: "nowrap",
        }}
      >
        <span>{label.text}</span>
        {label.value && <span style={{ color: c.acento }}>{label.value}</span>}
      </div>
    </AbsoluteFill>
  );
};
