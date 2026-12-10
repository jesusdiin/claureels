/**
 * Textos del perfil para los prompts. Cada prompt usa marcadores ({{NICHO}}, {{IDIOMA}}, {{PALETA}}…) y
 * `aplicarPerfil` los sustituye, así el mismo prompt sirve para cualquier marca o nicho.
 */

const lista = (palabras) => palabras.map((p) => `"${p}"`).join(", ");
const mayuscula = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

export const esOrganico = (perfil) => perfil.contenido !== "promocional";

/** "contenido orgánico sobre café y bubble tea (boba)" o "contenido de la marca X sobre …". */
export const nichoDe = (perfil) => (esOrganico(perfil) ? `contenido orgánico sobre ${perfil.tema}` : `contenido de la marca ${perfil.nombre} sobre ${perfil.tema}`);

const objetivoDe = (perfil) => {
  const fin = esOrganico(perfil) ? "El video enseña algo interesante; no vende nada." : "El video da a conocer la marca contando algo útil o interesante, sin exagerar.";
  return perfil.audiencia ? `${fin} Lo verán ${perfil.audiencia}.` : fin;
};

/** Reglas de tono del guion, una por línea. */
const reglasTono = (perfil) => {
  const reglas = [`${mayuscula(perfil.idioma)}, ${perfil.tono}. Frases cortas, de máximo 14 palabras.`];
  const prohibidas = perfil.palabrasProhibidas ?? [];
  if (esOrganico(perfil)) {
    reglas.push(`Contenido orgánico, sin venta${prohibidas.length ? `: no uses ${lista(prohibidas)}` : ""} ni nombres de marcas.`);
    reglas.push('Habla de las cosas en tercera persona: "el producto", nunca "nuestro producto".');
  } else {
    reglas.push(`Puedes nombrar la marca ${perfil.nombre}, sin prometer nada que la idea no diga.${prohibidas.length ? ` No uses ${lista(prohibidas)}.` : ""}`);
  }
  reglas.push(...(perfil.evitar ?? []));
  if (esOrganico(perfil)) reglas.push("La última frase es una pregunta o un dato que invita a pensar, sin llamado a la acción.");
  else reglas.push(perfil.cta ? `La última frase cierra con este llamado a la acción, dicho con naturalidad: "${perfil.cta}".` : "La última frase invita a conocer la marca, sin sonar a anuncio.");
  return reglas.map((r) => `- ${r}`).join("\n");
};

/** Unas cuantas palabras variadas (no cinco formas de la misma): la primera de cada raíz. */
const muestra = (palabras, n = 5) => {
  const vistas = new Set();
  return palabras.filter((p) => !vistas.has(p.slice(0, 3)) && vistas.add(p.slice(0, 3))).slice(0, n);
};

const tonoPortada = (perfil) =>
  esOrganico(perfil)
    ? `Sin venta ni marcas${perfil.palabrasProhibidas?.length ? `: nada de ${lista(muestra(perfil.palabrasProhibidas))}` : ""}.`
    : `Puede nombrar la marca ${perfil.nombre} si suma al gancho.`;

/** Sustituye los marcadores del perfil en un prompt. */
export const aplicarPerfil = (texto, perfil) =>
  texto
    .replaceAll("{{NICHO}}", () => nichoDe(perfil))
    .replaceAll("{{OBJETIVO}}", () => objetivoDe(perfil))
    .replaceAll("{{IDIOMA}}", () => perfil.idioma)
    .replaceAll("{{PALETA}}", () => perfil.paleta)
    .replaceAll("{{REGLAS_TONO}}", () => reglasTono(perfil))
    .replaceAll("{{TONO_PORTADA}}", () => tonoPortada(perfil));
