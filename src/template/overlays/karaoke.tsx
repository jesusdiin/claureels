import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../theme";
import { useColores } from "../marca";
import { wordsOf } from "../srt";
import type { Cue } from "../types";
import { clamp } from "./clamp";

/** Subtítulos karaoke arriba: palabra actual en caramelo, dichas en color pleno, pendientes tenues. */
export const Karaoke: React.FC<{ cues: Cue[]; onLight: (t: number) => boolean }> = ({ cues, onLight }) => {
  const c = useColores();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start - 0.12 && t < c.end + 0.15);
  if (!cue) return null;
  const light = onLight(t);
  const base = light ? c.tinta : c.textoClaro;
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
                color: active ? c.acento : base,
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
