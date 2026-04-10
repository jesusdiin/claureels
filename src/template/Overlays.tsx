import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../theme";
import { wordsOf } from "./srt";
import type { Cue, DataLabel as DL } from "./types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Subtítulos karaoke arriba: palabra actual en caramelo, dichas en color pleno, pendientes tenues. */
export const Karaoke: React.FC<{ cues: Cue[]; onLight: (t: number) => boolean }> = ({ cues, onLight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start - 0.12 && t < c.end + 0.15);
  if (!cue) return null;
  const light = onLight(t);
  const base = light ? C.ink : C.creamText;
  const inO = interpolate(t, [cue.start - 0.12, cue.start + 0.1], [0, 1], clamp);
  const outO = interpolate(t, [cue.end, cue.end + 0.15], [1, 0], clamp);
  const rise = interpolate(inO, [0, 1], [18, 0]);
  const words = wordsOf(cue);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 150,
          width: 900,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 68,
          lineHeight: 1.22,
          letterSpacing: -0.5,
          opacity: inO * outO,
          transform: `translateY(${rise}px)`,
          textShadow: light ? "none" : "0 4px 24px rgba(20,8,6,0.45)",
        }}
      >
        {words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const said = t >= w.end;
          const pop = interpolate(t, [w.start, w.start + 0.08, w.end], [1, 1.06, 1], clamp);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: 18,
                color: active ? C.caramel : base,
                opacity: active || said ? 1 : 0.32,
                transform: `scale(${active ? pop : 1})`,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Etiqueta de datos: pastilla en tinta, texto crema y número en caramelo. */
export const DataLabel: React.FC<{ label: DL }> = ({ label }) => {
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
          background: C.ink,
          boxShadow: "0 14px 30px rgba(15,5,3,0.45), inset 0 0 0 2px rgba(201,138,92,0.35)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 40,
          color: C.creamText,
          transform: `translateY(${(1 - s) * 30}px) scale(${0.7 + 0.3 * s})`,
          opacity: Math.min(s * 1.4, 1) * out,
          whiteSpace: "nowrap",
        }}
      >
        <span>{label.text}</span>
        {label.value && <span style={{ color: C.caramel }}>{label.value}</span>}
      </div>
    </AbsoluteFill>
  );
};

/** Dato grande ("16 s") en disco de tinta con número caramelo. */
export const StatBadge: React.FC<{ from: number; until: number; value: string; unit: string; caption: string }> = ({
  from,
  until,
  value,
  unit,
  caption,
}) => {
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
          background: `radial-gradient(circle at 35% 30%, #4A2420 0%, ${C.ink} 60%)`,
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
        <div style={{ color: C.caramel, fontWeight: 700, fontSize: 210, lineHeight: 1, letterSpacing: -6 }}>
          {shown}
          <span style={{ fontSize: 110, marginLeft: 14 }}>{unit}</span>
        </div>
        <div
          style={{
            marginTop: 6,
            color: C.creamText,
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

/** Cierre en crema con logotipo, eslogan y botón. */
export const EndCard: React.FC<{ from: number; logo?: string; tagline: string; cta: string; fine: string }> = ({
  from,
  logo,
  tagline,
  cta,
  fine,
}) => {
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
          background: C.cream,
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
            color: C.ink,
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
            background: C.ink,
            color: C.creamText,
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
