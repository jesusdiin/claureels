// Reglas de tono por perfil (contenido orgánico sin venta, o promocional con sus propias palabras vetadas)
// y de variedad (cada frase se ve distinta).
import { PALABRAS_VENTA } from "../repository/perfiles.mjs";

const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Expresión con las palabras prohibidas del perfil (palabra completa, sin importar mayúsculas). Null si no hay. */
export const palabrasProhibidasDe = (perfil) => {
  const palabras = (perfil?.palabrasProhibidas ?? (perfil?.contenido === "promocional" ? [] : PALABRAS_VENTA)).map((p) => String(p).trim()).filter(Boolean);
  return palabras.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${palabras.map(escapar).join("|")})(?![\\p{L}\\p{N}])`, "iu") : null;
};

/** Las del perfil orgánico predeterminado (se conserva el nombre para quien lo importe). */
export const PALABRAS_PROHIBIDAS = palabrasProhibidasDe(undefined);

/** Devuelve un error por cada texto que usa una palabra prohibida del perfil. */
export const revisarTono = (textos, perfil) => {
  const re = palabrasProhibidasDe(perfil);
  if (!re) return [];
  const organico = perfil?.contenido !== "promocional";
  return textos.flatMap((t, i) => {
    const m = String(t ?? "").match(re);
    if (!m) return [];
    return [
      organico
        ? `Frase ${i + 1}: usa "${m[0]}". El guion es educativo, sin venta (escribe "el producto", no "nuestro producto").`
        : `Frase ${i + 1}: usa "${m[0]}", que está entre las palabras prohibidas del perfil.`,
    ];
  });
};
