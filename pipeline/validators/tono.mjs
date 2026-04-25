// Reglas de tono (contenido orgánico, sin venta) y de variedad (cada frase se ve distinta).
export const PALABRAS_PROHIBIDAS = /\b(nosotros|nosotras|nuestr[oa]s?|te invitamos|pide|pidan|pedir|ven a|vengan|compr[ae]r?|descarg[ae]r?|ofert[ae]s?|promoci[oó]n(es)?|ordena[r]?)\b/i;

/** Devuelve un error por cada texto que suena a venta. */
export const revisarTono = (textos) =>
  textos.flatMap((t, i) => {
    const m = String(t ?? "").match(PALABRAS_PROHIBIDAS);
    return m ? [`Frase ${i + 1}: usa "${m[0]}". El guion es educativo, sin venta (escribe "el cold brew", no "nuestro cold brew").`] : [];
  });
