import { hashGuion } from "../repository/reels.mjs";
import { correr } from "../utils/proceso.mjs";
import { ROOT } from "../utils/paths.mjs";
import fs from "node:fs";
import path from "node:path";

export const voz = async (slug, { onLine } = {}) => {
  const hash = hashGuion(slug); // el guion con el que se genera la voz
  const { code } = await correr(process.execPath, ["scripts/generar-voz.mjs", path.join("reels", slug, "guion.srt"), path.join("public", slug, "voz.mp3")], { onLine });
  if (code !== 0) throw new Error(`generar-voz terminó con código ${code}`);
  fs.writeFileSync(path.join(ROOT, "public", slug, "voz.meta.json"), JSON.stringify({ srtHash: hash, creado: new Date().toISOString() }, null, 2) + "\n");
};
