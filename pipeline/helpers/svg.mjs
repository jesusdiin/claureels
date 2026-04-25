export const PROHIBIDO_SVG = /<script|<foreignObject|<image\b|<iframe|@import|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?!#)/i;
export const TAG_SVG = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[^\s=\/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;

/** Saca el <svg>…</svg> de la respuesta de Claude (puede venir con texto alrededor). */
export const extraerSvg = (texto) => {
  const m = String(texto ?? "").match(/<svg[\s\S]*<\/svg>/i);
  return m ? m[0] : null;
};

export const tituloSvg = (svg) => (svg.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
