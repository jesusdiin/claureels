import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { IlustracionAnimada } from "./escenas/ilustracion";
import type { Movimiento } from "./escenas/movimiento";
import { MOTIVOS } from "./motivos";
import { ESCENAS } from "./escenas";
import type { Widget } from "./escenas/widgets";
import { useColores } from "./marca";

/**
 * Fondo visual de cada frase. `motivo` es una escena de la marca (escenas/) o un icono suelto
 * (motivos/, para los Reels hechos antes). Las escenas de la marca llevan además un objeto héroe y
 * un widget de dato. Entre frases hay un fundido con un zoom suave, para que el video siga siendo continuo.
 */
export type MotivoEnEscena = { at: number; until: number; motivo: string; objeto?: string; widget?: Widget; ilustracion?: string; movimiento?: Movimiento };

export const MotivoScene: React.FC<{ motivos: MotivoEnEscena[] }> = ({ motivos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = useColores();
  // fondo detrás de las ilustraciones: degradado con los colores del perfil
  const fondo = `radial-gradient(ellipse at 50% 38%, ${c.fondo} 0%, ${c.fondoProfundo} 58%, color-mix(in srgb, ${c.fondoProfundo} 60%, black) 100%)`;
  const t = frame / fps;

  const activo = motivos.find((m) => t >= m.at - 0.05 && t < m.until) ?? null;
  const Escena = activo ? ESCENAS[activo.motivo] : undefined;
  const Icono = activo && !Escena ? MOTIVOS[activo.motivo] : undefined;
  const s = activo ? spring({ frame: frame - activo.at * fps, fps, config: { damping: 18, stiffness: 120 } }) : 0;
  const salida = activo ? interpolate(t, [activo.until - 0.35, activo.until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const deriva = interpolate(frame, [0, 600], [-12, 12]);

  // ilustración propia de la frase (SVG en public/<slug>/escenas/): sustituye a la escena del catálogo
  if (activo?.ilustracion) {
    return (
      <AbsoluteFill
        key={`${activo.at}-${activo.ilustracion}`}
        style={{ background: fondo, opacity: Math.min(1, s * 1.6) * salida }}
      >
        <IlustracionAnimada src={activo.ilustracion} t={t - activo.at} movimiento={activo.movimiento} />
        {/* sombra suave detrás de los subtítulos, para que el texto se lea sobre cualquier cielo */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 620, background: "linear-gradient(180deg, rgba(26,11,8,0.78) 0%, rgba(26,11,8,0.45) 55%, rgba(26,11,8,0) 100%)" }} />
      </AbsoluteFill>
    );
  }

  if (Escena && activo) {
    return (
      <AbsoluteFill
        key={`${activo.at}-${activo.motivo}`}
        style={{ transform: `scale(${1.04 - 0.04 * s})`, opacity: Math.min(1, s * 1.6) * salida }}
      >
        <Escena t={t - activo.at} dur={activo.until - activo.at} objeto={activo.objeto} widget={activo.widget} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: fondo }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 320,
          top: 640,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,217,168,0.22) 0%, rgba(255,217,168,0) 70%)",
          transform: `translateX(${deriva}px)`,
        }}
      />
      {Icono && activo && (
        <div
          key={`${activo.at}-${activo.motivo}`}
          style={{
            position: "absolute",
            left: 540 - 280,
            top: 680,
            width: 560,
            height: 560,
            transform: `translateY(${(1 - s) * 40}px) scale(${0.85 + 0.15 * s})`,
            opacity: s * salida,
            filter: "drop-shadow(0 24px 36px rgba(10,4,2,0.5))",
          }}
        >
          <Icono />
        </div>
      )}
    </AbsoluteFill>
  );
};
