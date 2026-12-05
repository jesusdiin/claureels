import { useMemo } from "react";
import { Player } from "@remotion/player";
import type { ReelJson } from "../../../src/template/reelSpec";
import { buildReelSpec } from "../../../src/template/reelSpec";
import { ReelTemplate } from "../../../src/template/ReelTemplate";
import { FPS, W, H } from "../../../src/theme";
import { stringifySrt } from "../../../src/template/srt";
import type { Cue } from "../../../src/template/types";
import { Alert } from "./ui";

/** Reproduce el Reel con el mismo ReelTemplate que el render, usando el borrador (sin guardar). */
export const Preview = ({ slug, json, cues }: { slug: string; json: ReelJson; cues: Cue[] }) => {
  const resultado = useMemo(() => {
    try {
      return { spec: buildReelSpec(slug, json, stringifySrt(cues)) as ReturnType<typeof buildReelSpec> };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [slug, json, cues]);

  if ("error" in resultado) {
    return (
      <div className="flex aspect-[9/16] items-center justify-center">
        <Alert tone="danger" className="text-center">
          {resultado.error}
        </Alert>
      </div>
    );
  }
  const { spec } = resultado;
  return (
    <Player
      component={ReelTemplate}
      inputProps={{ spec }}
      durationInFrames={spec.durationInFrames}
      fps={FPS}
      compositionWidth={W}
      compositionHeight={H}
      controls
      loop
      style={{ width: "100%", borderRadius: 16, overflow: "hidden" }}
    />
  );
};
