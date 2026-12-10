import fs from "node:fs";
import path from "node:path";
import { ROOT, estadoVoz, idPerfilDe, leerGuion, leerPerfil, leerReel, svgDeFrase, validarReel, validarSrt } from "../../pipeline/index.mjs";

/** Modelo que consume la UI de un Reel: problemas, frases, voz, render e ilustraciones/movimiento por frase. */
export const resumen = (slug) => {
  const json = leerReel(slug);
  const perfil = idPerfilDe(slug);
  const v = validarSrt(leerGuion(slug), leerPerfil(perfil));
  // problemas: por qué el guion guardado no se puede renderizar (el paso Guion los muestra arriba)
  const problemas = [...v.errores, ...(v.ok ? validarReel(json, v.cues) : [])];
  const dur = json.durationSec ?? null;
  return {
    slug,
    perfil,
    problemas,
    frases: v.cues,
    durationSec: dur,
    tieneVoz: fs.existsSync(path.join(ROOT, "public", slug, "voz.mp3")),
    vozEstado: estadoVoz(slug), // none | ok | stale | unknown
    tieneRender: fs.existsSync(path.join(ROOT, "out", `boba-reel-${slug}.mp4`)),
    tienePortada: fs.existsSync(path.join(ROOT, "out", `portada-${slug}.png`)),
    // una marca por frase: ¿ya tiene su ilustración (SVG) generada?
    svgs: Array.from({ length: v.cues }, (_, i) => svgDeFrase(slug, i + 1)),
    ilustraciones: Array.from({ length: v.cues }, (_, i) => fs.existsSync(path.join(ROOT, "public", slug, "escenas", `${svgDeFrase(slug, i + 1)}.svg`))),
    // una marca por frase: ¿ya tiene su movimiento (plan NN.json, o código NN.ts en reels antiguos)?
    movimientos: Array.from({ length: v.cues }, (_, i) =>
      ["json", "ts"].some((ext) => fs.existsSync(path.join(ROOT, "reels", slug, "movimiento", `${svgDeFrase(slug, i + 1)}.${ext}`))),
    ),
  };
};
