import fs from "node:fs";
import path from "node:path";
import { PERFILES, REELS } from "../utils/paths.mjs";

/**
 * Perfiles de marca o nicho: perfiles/<id>/perfil.json (tipo en src/template/perfil.ts). Dicen de qué trata
 * el contenido, en qué idioma y tono se escribe, qué no se dice y cómo se ve (colores, logo, paleta de las
 * ilustraciones). Los prompts y validadores los leen; la plantilla toma colores y logo del registro.
 */

export const PERFIL_PREDETERMINADO = "boba";

/** Palabras que suenan a venta: las que evita un perfil orgánico que no define las suyas. */
export const PALABRAS_VENTA = ["nosotros", "nosotras", "nuestro", "nuestra", "nuestros", "nuestras", "te invitamos", "pide", "pidan", "pedir", "ven a", "vengan", "compra", "comprar", "compre", "descarga", "descargar", "descargue", "oferta", "ofertas", "promoción", "promociones", "ordena", "ordenar"];

/** Valores de un perfil nuevo: contenido orgánico en español de México, sin catálogo del café. */
export const PERFIL_BASE = {
  nombre: "",
  tema: "",
  audiencia: "",
  idioma: "español de México",
  tono: "cálido, directo y claro",
  contenido: "organico",
  cta: "",
  palabrasProhibidas: PALABRAS_VENTA,
  evitar: [],
  paleta: "armónica y con buen contraste, con un color de acento",
  catalogoCafe: false,
  colores: {
    tinta: "#1F2937",
    acento: "#3B82F6",
    crema: "#F5F5F4",
    textoClaro: "#F8FAFC",
    suave: "#94A3B8",
    brillo: "#BFDBFE",
    fondo: "#334155",
    fondoProfundo: "#0F172A",
  },
  logo: "",
  cierre: { tagline: "", cta: "", fine: "" },
  vozId: "",
};

const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
export const idPerfilValido = (id) => ID.test(String(id ?? ""));
const archivo = (id) => path.join(PERFILES, id, "perfil.json");

export const listarPerfiles = () =>
  fs.existsSync(PERFILES) ? fs.readdirSync(PERFILES).filter((d) => idPerfilValido(d) && fs.existsSync(archivo(d))).sort() : [];

/** Perfil completo (con los valores base en lo que falte). */
export const leerPerfil = (id = PERFIL_PREDETERMINADO) => {
  if (!idPerfilValido(id) || !fs.existsSync(archivo(id))) throw new Error(`No existe el perfil "${id}"`);
  const p = JSON.parse(fs.readFileSync(archivo(id), "utf8"));
  return { ...PERFIL_BASE, ...p, colores: { ...PERFIL_BASE.colores, ...(p.colores ?? {}) }, cierre: { ...PERFIL_BASE.cierre, ...(p.cierre ?? {}) }, id };
};

/** Id del perfil de un reel (reel.json → "perfil"), o el predeterminado. */
export const idPerfilDe = (slug) => {
  const f = path.join(REELS, slug, "reel.json");
  const id = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).perfil : undefined;
  return id && fs.existsSync(archivo(id)) ? id : PERFIL_PREDETERMINADO;
};
export const perfilDe = (slug) => leerPerfil(idPerfilDe(slug));

const HEX = /^#[0-9a-fA-F]{6}$/;
/** Errores de un perfil antes de guardarlo. */
export const validarPerfil = (p) => {
  const errores = [];
  if (!String(p?.nombre ?? "").trim()) errores.push("Falta el nombre de la marca");
  if (!String(p?.tema ?? "").trim()) errores.push("Falta el tema: de qué trata el contenido");
  if (!["organico", "promocional"].includes(p?.contenido)) errores.push('El contenido debe ser "organico" o "promocional"');
  for (const [k, v] of Object.entries(p?.colores ?? {})) if (!HEX.test(String(v))) errores.push(`El color ${k} debe ser un hex de 6 dígitos (p. ej. #1F2937)`);
  if (p?.logo && !/^[a-z0-9][a-z0-9/_.-]*\.(png|svg|jpe?g|webp)$/i.test(p.logo)) errores.push("El logo debe ser una ruta dentro de public/ (png, svg, jpg o webp)");
  return errores;
};

/** Guarda perfiles/<id>/perfil.json (sin el id, que es la carpeta). */
export const guardarPerfil = (id, perfil) => {
  if (!idPerfilValido(id)) throw new Error("Usa un id en minúsculas con guiones, p. ej. libreria-centro");
  const { id: _id, ...datos } = perfil;
  const completo = { ...PERFIL_BASE, ...datos, colores: { ...PERFIL_BASE.colores, ...(datos.colores ?? {}) }, cierre: { ...PERFIL_BASE.cierre, ...(datos.cierre ?? {}) } };
  const errores = validarPerfil(completo);
  if (errores.length) throw new Error(errores.join("\n"));
  fs.mkdirSync(path.join(PERFILES, id), { recursive: true });
  fs.writeFileSync(archivo(id), JSON.stringify(completo, null, 2) + "\n");
  return { ...completo, id };
};
