import { HttpError } from "./errores.mjs";
import { listarSlugs } from "../../pipeline/index.mjs";

/** Devuelve el slug si el Reel existe; si no, un 404. */
export const slugDe = (slug) => {
  if (!listarSlugs().includes(slug)) throw new HttpError(404, `No existe el Reel "${slug}"`);
  return slug;
};
