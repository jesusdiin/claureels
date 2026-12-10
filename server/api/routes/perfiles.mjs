import fs from "node:fs";
import path from "node:path";
import { guardarPerfil, idPerfilValido, leerPerfil, listarPerfiles, ROOT, sincronizar, validarPerfil } from "../../../pipeline/index.mjs";
import { HttpError } from "../../helpers/errores.mjs";

const MAX_LOGO = 2 * 1024 * 1024;
const TIPOS = { "image/png": "png", "image/svg+xml": "svg", "image/jpeg": "jpg", "image/webp": "webp" };

const id400 = (id) => {
  if (!idPerfilValido(id)) throw new HttpError(400, "Usa un id en minúsculas con guiones, p. ej. libreria-centro");
  return id;
};
const leer = (id) => {
  try {
    return leerPerfil(id);
  } catch (e) {
    throw new HttpError(404, e.message);
  }
};

/** Perfiles de marca: listar, leer, guardar (crea si no existe) y subir el logo. */
export const rutasPerfiles = [
  ["GET", /^\/api\/perfiles$/, async () => ({ perfiles: listarPerfiles().map(leerPerfil) })],

  ["GET", /^\/api\/perfiles\/([a-z0-9-]+)$/, async ([, id]) => leer(id400(id))],

  ["PUT", /^\/api\/perfiles\/([a-z0-9-]+)$/, async ([, id], _res, body) => {
    id400(id);
    const errores = validarPerfil({ ...leerPerfilOVacio(id), ...body });
    if (errores.length) throw new HttpError(400, errores.join("\n"));
    const perfil = guardarPerfil(id, body);
    sincronizar(); // la plantilla toma colores y logo del registro
    return perfil;
  }],

  // body: { dataUrl: "data:image/png;base64,…" } → public/perfiles/<id>/logo.<ext>
  ["POST", /^\/api\/perfiles\/([a-z0-9-]+)\/logo$/, async ([, id], _res, body) => {
    id400(id);
    const m = String(body.dataUrl ?? "").match(/^data:([a-z/+]+);base64,(.+)$/);
    const ext = m && TIPOS[m[1]];
    if (!ext) throw new HttpError(400, "El logo debe ser PNG, SVG, JPG o WebP");
    const datos = Buffer.from(m[2], "base64");
    if (datos.length > MAX_LOGO) throw new HttpError(400, "El logo pesa más de 2 MB");
    const dir = path.join(ROOT, "public", "perfiles", id);
    fs.mkdirSync(dir, { recursive: true });
    for (const e of Object.values(TIPOS)) fs.rmSync(path.join(dir, `logo.${e}`), { force: true });
    fs.writeFileSync(path.join(dir, `logo.${ext}`), datos);
    return { logo: `perfiles/${id}/logo.${ext}` };
  }],
];

const leerPerfilOVacio = (id) => {
  try {
    return leerPerfil(id);
  } catch {
    return {};
  }
};
