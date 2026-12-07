/** Una descripción de escena útil para ilustrar tiene al menos esta cantidad de palabras. */
export const MIN_PALABRAS_ESCENA = 25;

export const palabras = (t) => String(t ?? "").trim().split(/\s+/).filter(Boolean).length;

/** Avisos (no bloquean) para descripciones demasiado cortas. `descripciones` va en orden de frase. */
export const avisosDescripcion = (descripciones) =>
  descripciones.flatMap((d, i) =>
    palabras(d) < MIN_PALABRAS_ESCENA ? [`Frase ${i + 1}: la escena tiene ${palabras(d)} palabras; describe también el entorno, la luz y el encuadre`] : [],
  );
