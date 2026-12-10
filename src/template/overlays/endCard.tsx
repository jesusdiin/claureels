import React from "react";
import { AbsoluteFill, Img, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../theme";
import { useColores } from "../marca";

/** Cierre en crema con logotipo, eslogan y botón. */
export const EndCard: React.FC<{ from: number; logo?: string; tagline: string; cta: string; fine: string }> = ({
  from,
  logo,
  tagline,
  cta,
  fine,
}) => {
  const c = useColores();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = from * fps;
  if (frame < f0) return null;
  const wipe = spring({ frame: frame - f0, fps, config: { damping: 20, stiffness: 90 } });
  const lg = spring({ frame: frame - f0 - 8, fps, config: { damping: 12, stiffness: 120 } });
  const tg = spring({ frame: frame - f0 - 18, fps, config: { damping: 16 } });
  const bt = spring({ frame: frame - f0 - 26, fps, config: { damping: 12 } });
  const breathe = 1 + Math.sin((frame - f0) / 9) * 0.015 * bt;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: c.crema,
          clipPath: `circle(${wipe * 130}% at 50% 62%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", fontFamily: FONT }}>
        {logo && (
          <Img
            src={logo}
            style={{
              position: "absolute",
              top: 520,
              width: 650,
              transform: `scale(${0.6 + 0.4 * lg}) rotate(${(1 - lg) * -8}deg)`,
              opacity: Math.min(1, lg * 1.5),
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            top: 1080,
            fontWeight: 700,
            fontSize: 54,
            color: c.tinta,
            opacity: tg,
            transform: `translateY(${(1 - tg) * 20}px)`,
          }}
        >
          {tagline}
        </div>
        <div
          style={{
            position: "absolute",
            top: 1200,
            height: 110,
            padding: "0 56px",
            borderRadius: 55,
            background: c.tinta,
            color: c.textoClaro,
            fontWeight: 700,
            fontSize: 46,
            display: "flex",
            alignItems: "center",
            transform: `scale(${bt * breathe})`,
            boxShadow: "0 16px 34px rgba(42,18,16,0.25)",
          }}
        >
          {cta}
        </div>
        <div style={{ position: "absolute", top: 1370, fontSize: 30, fontWeight: 400, color: "#8E7C74", opacity: bt }}>{fine}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
