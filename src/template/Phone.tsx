import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../theme";
import type { Recording } from "./types";

export const SCREEN = { w: 512, h: 1126, bezel: 26, radius: 64 };

/** Pantalla: grabación real (congela el primer/último fotograma fuera de su rango) o maqueta. */
const Screen: React.FC<{ rec: Recording }> = ({ rec }) => {
  const f = useCurrentFrame();
  if (rec.kind === "none") return null;
  if (rec.kind === "mock") return <>{rec.render(f)}</>;
  const v = <OffthreadVideo src={staticFile(rec.src)} muted style={{ width: SCREEN.w, height: SCREEN.h, display: "block" }} />;
  return (
    <>
      {rec.startAt > 0 && (
        <Sequence from={0} durationInFrames={rec.startAt} layout="none">
          <Freeze frame={0}>{v}</Freeze>
        </Sequence>
      )}
      <Sequence from={rec.startAt} durationInFrames={rec.durationInFrames} layout="none">
        {v}
      </Sequence>
      <Sequence from={rec.startAt + rec.durationInFrames} layout="none">
        <Freeze frame={rec.durationInFrames - 1}>{v}</Freeze>
      </Sequence>
    </>
  );
};

/**
 * Teléfono ilustrado con grosor (capa lateral desplazada), sombra suave e inclinación 3D.
 * `progress` 0→1 lo sube desde abajo; `tilt` en grados.
 */
export const Phone: React.FC<{ rec: Recording; y: number; scale: number; tilt: number; opacity?: number }> = ({
  rec,
  y,
  scale,
  tilt,
  opacity = 1,
}) => {
  const ow = SCREEN.w + SCREEN.bezel * 2;
  const oh = SCREEN.h + SCREEN.bezel * 2;
  return (
    <AbsoluteFill style={{ perspective: 2200, opacity }}>
      <div
        style={{
          position: "absolute",
          left: 540 - ow / 2,
          top: y,
          width: ow,
          height: oh,
          transform: `scale(${scale}) rotateX(${tilt * 0.6}deg) rotateY(${-tilt}deg) rotateZ(${tilt * 0.15}deg)`,
          transformOrigin: "50% 60%",
          transformStyle: "preserve-3d",
        }}
      >
        {/* sombra proyectada */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: SCREEN.radius + SCREEN.bezel,
            transform: "translate(26px, 46px)",
            background: "rgba(18,6,4,0.55)",
            filter: "blur(34px)",
          }}
        />
        {/* grosor del equipo */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: SCREEN.radius + SCREEN.bezel,
            transform: "translate(12px, 10px)",
            background: "#140806",
          }}
        />
        {/* carcasa */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: SCREEN.radius + SCREEN.bezel,
            background: `linear-gradient(145deg, #4A2620 0%, ${C.ink} 45%, #1A0A08 100%)`,
            boxShadow: "inset 0 0 0 3px rgba(255,220,190,0.10)",
          }}
        />
        {/* botones laterales */}
        <div style={{ position: "absolute", right: -7, top: 260, width: 8, height: 130, borderRadius: 4, background: "#1A0A08" }} />
        <div style={{ position: "absolute", left: -7, top: 220, width: 8, height: 80, borderRadius: 4, background: "#1A0A08" }} />
        {/* pantalla */}
        <div
          style={{
            position: "absolute",
            left: SCREEN.bezel,
            top: SCREEN.bezel,
            width: SCREEN.w,
            height: SCREEN.h,
            borderRadius: SCREEN.radius,
            overflow: "hidden",
            background: "#1E1E1E",
          }}
        >
          <Screen rec={rec} />
          {/* brillo del vidrio */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 35%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
