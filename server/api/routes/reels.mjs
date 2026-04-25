import { crearReel, guardarGuion, guardarReel, leerGuion, leerReel, listarSlugs, validarReel, validarSrt } from "../../../pipeline/index.mjs";
import { HttpError } from "../../helpers/errores.mjs";
import { slugDe } from "../../helpers/slug.mjs";
import { resumen } from "../../views/resumen.mjs";

/** Rutas de los Reels: listar, crear, leer y guardar guion + diseño. */
export const rutasReels = [
  ["GET", /^\/api\/reels$/, async () => ({ reels: listarSlugs().map(resumen) })],

  ["POST", /^\/api\/reels$/, async (_m, _res, body) => {
    crearReel(body.slug);
    return { slug: body.slug };
  }],

  ["GET", /^\/api\/reels\/([a-z0-9-]+)$/, async ([, slug]) => {
    slugDe(slug);
    return { ...resumen(slug), json: leerReel(slug), srt: leerGuion(slug) };
  }],

  // Guarda guion y diseño juntos: valida los dos antes de escribir nada.
  ["PUT", /^\/api\/reels\/([a-z0-9-]+)$/, async ([, slug], _res, body) => {
    slugDe(slug);
    const v = validarSrt(body.srt);
    if (!v.ok) throw new HttpError(400, v.errores.join("\n"));
    const errores = validarReel(body.json, v.cues);
    if (errores.length) throw new HttpError(400, errores.join("\n"));
    guardarGuion(slug, body.srt);
    guardarReel(slug, body.json);
    return resumen(slug);
  }],
];
