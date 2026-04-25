import { sincronizar } from "../repository/registro.mjs";
import { correr } from "../utils/proceso.mjs";
import { pascal } from "../helpers/nombres.mjs";
import { FPS } from "../utils/paths.mjs";
import { listarSlugs } from "../repository/reels.mjs";
export const still = async (slug, seg, { onLine } = {}) => {
  sincronizar();
  const t = Number(seg ?? 0);
  const { code } = await correr("npx", ["remotion", "still", "src/index.ts", pascal(slug), `out/still-${slug}-${t}s.png`, `--frame=${Math.round(t * FPS)}`], { onLine });
  if (code !== 0) throw new Error(`remotion still terminó con código ${code}`);
};

export const render = async (slug, { onLine } = {}) => {
  sincronizar();
  if (!listarSlugs().includes(slug)) throw new Error(`El Reel "${slug}" no está en el registro; revisa reels/${slug}/reel.json`);
  const { code } = await correr("npx", ["remotion", "render", "src/index.ts", pascal(slug), `out/boba-reel-${slug}.mp4`, "--concurrency=3"], { onLine });
  if (code !== 0) throw new Error(`remotion render terminó con código ${code}`);
};
