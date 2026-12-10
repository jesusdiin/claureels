import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CafeScene, ease } from "./CafeScene";
import { MotivoScene } from "./MotivoScene";
import { Phone } from "./Phone";
import { DataLabel, EndCard, Karaoke, StatBadge } from "./overlays";
import type { ReelSpec } from "./types";
import { useFonts } from "../fonts";
import { MarcaCtx } from "./marca";
import { marcaDe } from "./perfil";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Plantilla de Reel 9:16 (colores y logo del perfil de marca; la barra del café es de Boba & Coffee)
 *   1. Gancho en la barra ilustrada (cámara empuja hacia la fila)
 *   2. Sube el teléfono con la grabación real; etiquetas de datos sincronizadas
 *   3. Dato grande sobre el teléfono
 *   4. Cierre en crema con logotipo
 */
export const ReelTemplate: React.FC<{ spec: ReelSpec }> = ({ spec }) => {
  useFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pIn = spec.phoneIn * fps;

  // cámara: empuje lento durante el gancho, luego se asienta detrás del teléfono
  const push = interpolate(t, [0, spec.phoneIn + 0.6], [0, 1], { ...clamp, easing: ease });
  const drift = Math.sin(frame / 90) * 6;
  const cam = {
    zoom: interpolate(push, [0, 1], [1.0, 1.14]) + interpolate(t, [spec.phoneIn, spec.endAt], [0, 0.04], clamp),
    x: interpolate(push, [0, 1], [30, -20]) + drift,
    y: interpolate(push, [0, 1], [0, -40]),
  };
  const dim = interpolate(t, [spec.phoneIn - 0.1, spec.phoneIn + 0.5], [0, 1], clamp);

  // teléfono: sube con resorte y se endereza
  const up = spring({ frame: frame - pIn, fps, config: { damping: 16, stiffness: 90, mass: 0.9 } });
  // En la escena de motivos el teléfono baja y se reduce para dejar el motivo arriba
  const escena = spec.escena ?? "cafe";
  const { logo: conLogo, ...cierre } = spec.endCard;
  const enMotivos = escena !== "cafe";
  const phoneY = interpolate(up, [0, 1], [1950, enMotivos ? 690 : 580]);
  const tilt = interpolate(up, [0, 1], [14, 0]) + Math.sin(frame / 70) * 1.2 * up;
  const statPush = interpolate(t, [spec.statAt, spec.statAt + 0.5], [1, 0.94], { ...clamp, easing: ease });
  const statFade = interpolate(t, [spec.statAt, spec.statAt + 0.4], [1, 0.55], clamp);

  const marca = spec.marca ?? marcaDe();
  const voiceVol = spec.voice?.volume ?? 1;
  const total = spec.durationInFrames;

  return (
    <MarcaCtx.Provider value={marca}>
    {/* base detrás de los fundidos: el fondo profundo del perfil, oscurecido (en Boba ≈ #1a0b08) */}
    <AbsoluteFill style={{ backgroundColor: `color-mix(in srgb, ${marca.colores.fondoProfundo} 60%, black)` }}>
      {escena === "cafe" ? (
        <CafeScene cam={cam} queue={spec.queue} dim={dim} night={spec.night} />
      ) : (
        <MotivoScene motivos={spec.motivos ?? []} />
      )}

      {/* etiqueta del gancho */}
      {spec.hookLabel && (
        <DataLabel label={{ at: 0.6, until: spec.phoneIn - 0.1, text: spec.hookLabel.text, value: spec.hookLabel.value, y: 1640 }} />
      )}

      {frame >= pIn - 2 && spec.recording.kind !== "none" && <Phone rec={spec.recording} y={phoneY} scale={enMotivos ? statPush * 0.56 : statPush} tilt={tilt} opacity={statFade} />}

      {spec.labels.map((l, i) => (
        <DataLabel key={i} label={enMotivos && l.y === undefined ? { ...l, y: 930 } : l} />
      ))}

      {spec.stat.value && <StatBadge from={spec.statAt} until={spec.endAt + 0.2} {...spec.stat} />}

      {(conLogo || cierre.tagline || cierre.cta) && (
        <EndCard from={spec.endAt} logo={conLogo ? staticFile(marca.logo) : undefined} {...cierre} />
      )}

      <Karaoke cues={spec.cues} onLight={(s) => s >= spec.endAt + 0.25} />

      {/* música: entra suave, baja bajo la voz, sale con el cierre */}
      <Audio
        src={staticFile(spec.music.src)}
        volume={(f) =>
          spec.music.volume *
          (spec.voice ? 0.55 : 1) *
          interpolate(f, [0, 15, total - 45, total], [0, 1, 1, 0], clamp)
        }
      />
      {spec.voice && <Audio src={staticFile(spec.voice.src)} volume={voiceVol} />}
    </AbsoluteFill>
    </MarcaCtx.Provider>
  );
};
