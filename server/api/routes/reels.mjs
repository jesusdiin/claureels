import { crearReel, guardarGuion, guardarReel, leerGuion, leerPerfil, leerReel, listarSlugs, PERFIL_PREDETERMINADO, validarReel, validarSrt } from "../../../pipeline/index.mjs";
import { HttpError } from "../../helpers/errores.mjs";
import { slugDe } from "../../helpers/slug.mjs";
import { resumen } from "../../views/resumen.mjs";

/** Rutas de los Reels: listar, crear, leer y guardar guion + diseño. */
export const rutasReels = [
  ["GET", /^\/api\/reels$/, async () => ({ reels: listarSlugs().map(resumen) })],

  ["POST", /^\/api\/reels$/, async (_m, _res, body) => {
    try {
      crearReel(body.slug, { perfil: body.perfil || PERFIL_PREDETERMINADO });
    } catch (e) {
      throw new HttpError(400, e.message);
    }
    return { slug: body.slug };
  }],

  ["GET", /^\/api\/reels\/([a-z0-9-]+)$/, async ([, slug]) => {
    slugDe(slug);
    return { ...resumen(slug), json: leerReel(slug), srt: leerGuion(slug) };
  }],

  // Guarda guion y diseño juntos: valida los dos antes de escribir nada.
  ["PUT", /^\/api\/reels\/([a-z0-9-]+)$/, async ([, slug], _res, body) => {
    slugDe(slug);
    // el tono se revisa con el perfil que se está guardando (puede haber cambiado en el editor)
    const perfil = leerPerfil(body.json?.perfil || PERFIL_PREDETERMINADO);
    const v = validarSrt(body.srt, perfil);
    if (!v.ok) throw new HttpError(400, v.errores.join("\n"));
    const errores = validarReel(body.json, v.cues);
    if (errores.length) throw new HttpError(400, errores.join("\n"));
    guardarGuion(slug, body.srt, perfil);
    guardarReel(slug, body.json);
    return resumen(slug);
  }],
];
