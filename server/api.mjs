// API local del portal de Reels. Se monta como middleware del servidor de Vite (ver web/vite.config.ts),
// así `npm run web` levanta todo con un solo proceso. Usa la misma lógica que la CLI (scripts/reel.mjs).
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  ROOT,
  listarSlugs,
  estadoVoz,
  leerReel,
  leerGuion,
  crearReel,
  guardarReel,
  guardarGuion,
  validarSrt,
  validarReel,
  generarGuion,
  voz,
  ilustrarFrase,
  ilustrarTodas,
  moverFrase,
  moverTodas,
  svgDeFrase,
  still,
  render,
} from "../pipeline/index.mjs";

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ── trabajos largos (voz, still, render): uno a la vez, logs por SSE ───────────
const jobs = new Map();
let activo = null;

const crearJob = (nombre, fn) => {
  if (activo?.status === "running") throw new HttpError(409, `Ya hay un proceso en marcha: ${activo.nombre}`);
  const job = { id: randomUUID(), nombre, status: "running", lines: [], subs: new Set() };
  jobs.set(job.id, job);
  activo = job;
  const onLine = (l) => {
    job.lines.push(l);
    job.subs.forEach((send) => send(l));
  };
  fn(onLine)
    .then(() => finalizar(job, "ok"))
    .catch((e) => {
      onLine(`✗ ${e.message}`);
      finalizar(job, "error");
    });
  return job;
};

const finalizar = (job, status) => {
  job.status = status;
  job.subs.forEach((send) => send(null, status));
  job.subs.clear();
};

// ── helpers HTTP ───────────────────────────────────────────────────────────────
const leerBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new HttpError(400, "JSON no válido"));
      }
    });
    req.on("error", reject);
  });

const enviar = (res, status, cuerpo) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(cuerpo));
};

const slugDe = (slug) => {
  if (!listarSlugs().includes(slug)) throw new HttpError(404, `No existe el Reel "${slug}"`);
  return slug;
};

const resumen = (slug) => {
  const json = leerReel(slug);
  const v = validarSrt(leerGuion(slug));
  // problemas: por qué el guion guardado no se puede renderizar (el paso Guion los muestra arriba)
  const problemas = [...v.errores, ...(v.ok ? validarReel(json, v.cues) : [])];
  const dur = json.durationSec ?? null;
  return {
    slug,
    problemas,
    frases: v.cues,
    durationSec: dur,
    tieneVoz: fs.existsSync(path.join(ROOT, "public", slug, "voz.mp3")),
    vozEstado: estadoVoz(slug), // none | ok | stale | unknown
    tieneRender: fs.existsSync(path.join(ROOT, "out", `boba-reel-${slug}.mp4`)),
    // una marca por frase: ¿ya tiene su ilustración (SVG) generada?
    svgs: Array.from({ length: v.cues }, (_, i) => svgDeFrase(slug, i + 1)),
    ilustraciones: Array.from({ length: v.cues }, (_, i) => fs.existsSync(path.join(ROOT, "public", slug, "escenas", `${svgDeFrase(slug, i + 1)}.svg`))),
    // una marca por frase: ¿ya tiene su movimiento (código en reels/<slug>/movimiento/NN.ts)?
    movimientos: Array.from({ length: v.cues }, (_, i) => fs.existsSync(path.join(ROOT, "reels", slug, "movimiento", `${svgDeFrase(slug, i + 1)}.ts`))),
  };
};

// ── rutas ──────────────────────────────────────────────────────────────────────
const rutas = [
  ["GET", /^\/api\/reels$/, async () => ({ reels: listarSlugs().map(resumen) })],

  ["POST", /^\/api\/reels$/, async (_m, _res, body) => {
    crearReel(body.slug);
    return { slug: body.slug };
  }],

  ["GET", /^\/api\/reels\/([a-z0-9-]+)$/, async ([, slug]) => {
    slugDe(slug);
    return { ...resumen(slug), json: leerReel(slug), srt: leerGuion(slug) };
  }],

  // Guarda guion y diseño juntos: valida los dos antes de escribir nada.
  ["PUT", /^\/api\/reels\/([a-z0-9-]+)$/, async ([, slug], _res, body) => {
    slugDe(slug);
    const v = validarSrt(body.srt);
    if (!v.ok) throw new HttpError(400, v.errores.join("\n"));
    const errores = validarReel(body.json, v.cues);
    if (errores.length) throw new HttpError(400, errores.join("\n"));
    guardarGuion(slug, body.srt);
    guardarReel(slug, body.json);
    return resumen(slug);
  }],

  // Genera el movimiento de cada frase como código (reels/<slug>/movimiento/NN.ts).
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/mover$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`mover ${slug}`, (onLine) => moverTodas(slug, { onLine })).id };
  }],
  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/mover\/(\d+)$/, async ([, slug, n]) => {
    slugDe(slug);
    return { jobId: crearJob(`mover ${slug} #${n}`, (onLine) => moverFrase(slug, Number(n), { onLine })).id };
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
    return generarGuion(body.idea, { excluir: slug });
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

  ["POST", /^\/api\/reels\/([a-z0-9-]+)\/render$/, async ([, slug]) => {
    slugDe(slug);
    return { jobId: crearJob(`render ${slug}`, (onLine) => render(slug, { onLine })).id };
  }],
];

const SSE = /^\/api\/jobs\/([0-9a-f-]+)\/events$/;
const ARCHIVO_OUT = /^\/api\/out\/([A-Za-z0-9._-]+)$/;

const streamJob = (req, res, id) => {
  const job = jobs.get(id);
  if (!job) return enviar(res, 404, { error: "Trabajo no encontrado" });
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const escribir = (line, status) => {
    if (line !== null && line !== undefined) res.write(`data: ${JSON.stringify(line)}\n\n`);
    if (status) {
      res.write(`event: done\ndata: ${JSON.stringify({ status })}\n\n`);
      res.end();
    }
  };
  job.lines.forEach((l) => escribir(l));
  if (job.status !== "running") return escribir(null, job.status);
  job.subs.add(escribir);
  req.on("close", () => job.subs.delete(escribir));
};

const servirOut = (res, name) => {
  const file = path.join(ROOT, "out", name);
  if (!fs.existsSync(file)) return enviar(res, 404, { error: "No existe" });
  const tipo = name.endsWith(".mp4") ? "video/mp4" : name.endsWith(".png") ? "image/png" : "application/octet-stream";
  res.setHeader("Content-Type", tipo);
  fs.createReadStream(file).pipe(res);
};

/** Middleware para el servidor de Vite. Responde solo a /api/*. */
export const apiMiddleware = async (req, res, next) => {
  const url = new URL(req.url, "http://localhost");
  if (!url.pathname.startsWith("/api/")) return next();
  try {
    let m = url.pathname.match(SSE);
    if (m && req.method === "GET") return streamJob(req, res, m[1]);
    m = url.pathname.match(ARCHIVO_OUT);
    if (m && req.method === "GET") return servirOut(res, m[1]);

    for (const [metodo, patron, handler] of rutas) {
      const coincide = url.pathname.match(patron);
      if (coincide && req.method === metodo) {
        const body = req.method === "GET" ? {} : await leerBody(req);
        return enviar(res, 200, await handler(coincide, res, body));
      }
    }
    return enviar(res, 404, { error: "Ruta no encontrada" });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    return enviar(res, status, { error: e.message });
  }
};
