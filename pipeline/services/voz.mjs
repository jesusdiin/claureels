import { hashGuion } from "../repository/reels.mjs";
import { perfilDe } from "../repository/perfiles.mjs";
import { correr } from "../utils/proceso.mjs";
import { ROOT } from "../utils/paths.mjs";
import fs from "node:fs";
import path from "node:path";

export const voz = async (slug, { onLine } = {}) => {
  const hash = hashGuion(slug); // el guion con el que se genera la voz
  // la voz del perfil, si tiene una; si no, ELEVENLABS_VOICE_ID del .env
  const vozId = perfilDe(slug).vozId;
  const { code } = await correr(process.execPath, ["scripts/generar-voz.mjs", path.join("reels", slug, "guion.srt"), path.join("public", slug, "voz.mp3")], { onLine, env: vozId ? { ELEVENLABS_VOICE_ID: vozId } : undefined });
  if (code !== 0) throw new Error(`generar-voz terminó con código ${code}`);
  fs.writeFileSync(path.join(ROOT, "public", slug, "voz.meta.json"), JSON.stringify({ srtHash: hash, creado: new Date().toISOString() }, null, 2) + "\n");
};
