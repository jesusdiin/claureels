import { C } from "../theme";

/**
 * Perfil de marca o nicho (perfiles/<id>/perfil.json). Define de qué trata el contenido, cómo se habla y
 * cómo se ve el reel. El pipeline lo usa en los prompts y validadores; la plantilla, para colores y logo.
 */
export type ColoresMarca = {
  /** fondo de etiquetas y botones; texto sobre crema */
  tinta: string;
  /** números y la palabra activa de los subtítulos */
  acento: string;
  /** fondo del cierre y de la pastilla del logo */
  crema: string;
  /** texto sobre fondos oscuros */
  textoClaro: string;
  suave: string;
  brillo: string;
  /** degradado de fondo detrás de las ilustraciones */
  fondo: string;
  fondoProfundo: string;
};

export type Perfil = {
  nombre: string;
  /** de qué trata el contenido, p. ej. "café y bubble tea (boba)" */
  tema: string;
  audiencia: string;
  /** idioma y variante en que se escribe, p. ej. "español de México" */
  idioma: string;
  tono: string;
  /** orgánico: enseña sin vender; promocional: puede nombrar la marca y cerrar con un llamado a la acción */
  contenido: "organico" | "promocional";
  cta: string;
  palabrasProhibidas: string[];
  /** reglas extra, una por línea en el prompt */
  evitar: string[];
  /** paleta de las ilustraciones, en palabras */
  paleta: string;
  /** escenas de la barra del café, piezas del catálogo y maqueta del POS (solo Boba & Coffee) */
  catalogoCafe: boolean;
  colores: ColoresMarca;
  /** ruta dentro de public/, p. ej. "brand/logo.png" */
  logo: string;
  cierre: { tagline: string; cta: string; fine: string };
  /** voz de ElevenLabs; vacío usa ELEVENLABS_VOICE_ID */
  vozId: string;
};

export const PERFIL_PREDETERMINADO = "boba";

export const COLORES_BASE: ColoresMarca = {
  tinta: C.ink,
  acento: C.caramel,
  crema: C.cream,
  textoClaro: C.creamText,
  suave: C.muted,
  brillo: C.glow,
  fondo: C.wallLight,
  fondoProfundo: C.wallDeep,
};

/** Lo que la plantilla necesita del perfil. */
export type Marca = { nombre: string; colores: ColoresMarca; logo: string };

export const marcaDe = (p?: Partial<Perfil> | null): Marca => ({
  nombre: p?.nombre ?? "",
  colores: { ...COLORES_BASE, ...(p?.colores ?? {}) },
  logo: p?.logo || "brand/logo.png",
});
