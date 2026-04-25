import { PROHIBIDO_SVG, TAG_SVG } from "../helpers/svg.mjs";
import { normaliza, palabrasClave } from "./originalidad.mjs";
/** Revisa que el SVG sea seguro, bien formado y con detalle. Devuelve la lista de errores. */
export const TIPOS_OBJETO = ["animal", "persona", "planta", "objeto", "luz", "fondo", "fx"];

export const revisarSvg = (svg) => {
  if (!svg) return ["La respuesta no contiene un <svg>"];
  const errores = [];
  if (Buffer.byteLength(svg, "utf8") > 300 * 1024) errores.push("El SVG pesa más de 300 KB");
  if (!/viewBox="0 0 1080 1920"/.test(svg)) errores.push('El SVG debe tener viewBox="0 0 1080 1920" (vertical, a pantalla completa)');
  const prohibido = svg.match(PROHIBIDO_SVG);
  if (prohibido) errores.push(`El SVG usa algo no permitido: ${prohibido[0].trim()}`);
  const formas = (svg.match(/<(path|circle|rect|ellipse|polygon|polyline|line)\b/g) ?? []).length;
  // objetos nombrados: el guion de movimiento apunta a ellos por id
  const objetos = [...svg.matchAll(/<g\b[^>]*\bid="(obj-[a-z0-9-]+)"/g)].map((m) => m[1]);
  if (objetos.length < 1) errores.push('Falta nombrar los objetos: cada figura necesita un grupo con id="obj-<nombre>"');
  if (new Set(objetos).size !== objetos.length) errores.push("Hay ids obj- repetidos");
  // movimiento: al menos 3 grupos animados, y alguno que no sea solo pulsar (si no, no se nota)
  // tipo de cada objeto: decide cómo se mueve (ver prompt-movimiento-codigo.md)
  for (const m of svg.matchAll(/<g\b[^>]*\bid="obj-[a-z0-9-]+"[^>]*>/g)) {
    const tipo = /\bdata-tipo="([a-z]+)"/.exec(m[0])?.[1];
    if (!tipo) errores.push(`${m[0].match(/id="([^"]+)"/)[1]} no tiene data-tipo`);
    else if (!TIPOS_OBJETO.includes(tipo)) errores.push(`${m[0].match(/id="([^"]+)"/)[1]}: data-tipo "${tipo}" no existe (usa ${TIPOS_OBJETO.join(", ")})`);
  }
  if (formas < 25) errores.push(`Muy simple: ${formas} formas; pide al menos 25`);
  // etiquetas balanceadas (sin parser XML: basta para detectar un SVG truncado o mal cerrado)
  const pila = [];
  for (const t of svg.matchAll(TAG_SVG)) {
    if (!t[2]) continue; // comentario, declaración o proceso
    const [, cierre, nombre, , autocierre] = t;
    if (autocierre) continue;
    if (!cierre) pila.push(nombre);
    else if (pila.pop() !== nombre) return [...errores, `Etiqueta mal cerrada cerca de </${nombre}>`];
  }
  if (pila.length) errores.push(`Etiquetas sin cerrar: ${pila.slice(0, 3).join(", ")}`);
  return errores;
};

/** Aviso (no bloquea): la ilustración debería mostrar al menos una palabra clave de la frase en su <title>. */
export const revisarPertinencia = (frase, svg) => {
  const claves = [...palabrasClave(normaliza(frase))];
  if (!claves.length) return [];
  const titulos = [...svg.matchAll(/<title>([\s\S]*?)<\/title>|aria-label="([^"]*)"/gi)].map((m) => normaliza(m[1] ?? m[2] ?? "")).join(" ");
  const ok = claves.some((w) => titulos.includes(w.slice(0, 5)));
  return ok ? [] : [`La ilustración no declara lo que dice la frase (${claves.slice(0, 4).join(", ")}). Revisa el <title>.`];
};
