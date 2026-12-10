import React from "react";
import { Composition } from "remotion";
import { ReelTemplate } from "./template/ReelTemplate";
import { Portada } from "./template/Portada";
import { buildReelSpec, type ReelJson } from "./template/reelSpec";
import { perfiles, reelSources } from "./reels/registry.gen";
import { PERFIL_PREDETERMINADO } from "./template/perfil";
import type { ReelSpec } from "./template/types";
import { FPS, W, H } from "./theme";

// Cada carpeta de reels/ con reel.json se vuelve una composición. Para un Reel nuevo: node scripts/reel.mjs new <slug>
// Un Reel con referencias rotas no debe tumbar a los demás: se omite y se avisa en consola.
export const reels: ReelSpec[] = [];
export const reelesConError: { slug: string; error: string }[] = [];
for (const s of reelSources) {
  try {
    const json = s.json as ReelJson;
    reels.push(buildReelSpec(s.slug, json, s.srt, s.movimientos, perfiles[json.perfil ?? PERFIL_PREDETERMINADO]));
  } catch (e) {
    reelesConError.push({ slug: s.slug, error: (e as Error).message });
    console.error(`[reels] ${s.slug} omitido: ${(e as Error).message}`);
  }
}

// Se pasa solo el id como prop (los props deben ser serializables).
const ReelById: React.FC<{ reelId: string }> = ({ reelId }) => <ReelTemplate spec={reels.find((r) => r.id === reelId)!} />;
const PortadaById: React.FC<{ reelId: string }> = ({ reelId }) => {
  const spec = reels.find((r) => r.id === reelId)!;
  return <Portada portada={spec.portada!} marca={spec.marca} />;
};

export const RemotionRoot: React.FC = () => (
  <>
    {reels.map((spec) => (
      <Composition
        key={spec.id}
        id={spec.id}
        component={ReelById}
        durationInFrames={spec.durationInFrames}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ reelId: spec.id }}
      />
    ))}
    {/* portada (miniatura) de cada Reel que ya tiene su ilustración: un solo fotograma */}
    {reels
      .filter((spec) => spec.portada)
      .map((spec) => (
        <Composition
          key={`${spec.id}Portada`}
          id={`${spec.id}Portada`}
          component={PortadaById}
          durationInFrames={1}
          fps={FPS}
          width={W}
          height={H}
          defaultProps={{ reelId: spec.id }}
        />
      ))}
  </>
);
