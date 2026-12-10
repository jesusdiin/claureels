import { describirEscenas, generarGuion, idPerfilDe, leerPerfil, generarPortada, ilustrarFrase, ilustrarTodas, moverFrase, moverTodas, render, still, voz } from "../../../pipeline/index.mjs";
import { HttpError } from "../../helpers/errores.mjs";
import { slugDe } from "../../helpers/slug.mjs";
import { crearJob } from "../../jobs/trabajos.mjs";

/** Rutas que lanzan trabajos largos (un job con log en vivo) o piden un guion a Claude Code. */
export const rutasProcesos = [
  // Genera el movimiento de cada frase como código (reels/<slug>/movimiento/NN.ts).
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/mover$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`mover ${slug}`, (onLine) => moverTodas(slug, { onLine })).id };
  }],
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/mover\/(\d+)$/, async ([, slug, n]) => {
    slugDe(slug);
    return { jobId: crearJob(`mover ${slug} #${n}`, (onLine) => moverFrase(slug, Number(n), { onLine })).id };
  }],

  // Describe con Claude Code la escena de cada frase (la guía del ilustrador).
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/describir$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`describir ${slug}`, (onLine) => describirEscenas(slug, { onLine })).id };
  }],
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/describir\/(\d+)$/, async ([, slug, n]) => {
    slugDe(slug);
    return { jobId: crearJob(`describir ${slug} #${n}`, (onLine) => describirEscenas(slug, { n: Number(n), onLine })).id };
  }],

  // Ilustra las frases con Claude Code (un SVG por frase, al momento de pedirlo).
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/ilustrar$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`ilustrar ${slug}`, (onLine) => ilustrarTodas(slug, { onLine })).id };
  }],
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/ilustrar\/(\d+)$/, async ([, slug, n]) => {
    slugDe(slug);
    return { jobId: crearJob(`ilustrar ${slug} #${n}`, (onLine) => ilustrarFrase(slug, Number(n), { onLine })).id };
  }],

  // Pide un guion a Claude Code. No escribe: el usuario lo revisa y luego lo guarda con PUT.
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/guion\/propuesta$/, async ([, slug], _res, body) => {
    slugDe(slug);
    // el perfil elegido en el editor, aunque todavía no esté guardado
    return generarGuion(body.idea, { excluir: slug, perfil: leerPerfil(body.perfil || idPerfilDe(slug)) });
  }],

  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/voz$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`voz ${slug}`, (onLine) => voz(slug, { onLine })).id };
  }],

  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/still$/, async ([, slug], _res, body) => {
    slugDe(slug);
    const seg = Number(body.seg ?? 0);
    if (!(seg >= 0)) throw new HttpError(400, "Segundo no válido");
    return { jobId: crearJob(`still ${slug} @${seg}s`, (onLine) => still(slug, seg, { onLine })).id };
  }],

  // Portada (miniatura): título, escena y dibujo con Claude, y composición con Remotion.
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/portada$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`portada ${slug}`, (onLine) => generarPortada(slug, { onLine })).id };
  }],
  // Solo vuelve a componer la portada con el título guardado (sin Claude).
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/portada-texto$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`portada ${slug} (texto)`, (onLine) => generarPortada(slug, { onLine, soloTexto: true })).id };
  }],

  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/render$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`render ${slug}`, (onLine) => render(slug, { onLine })).id };
  }],
];
