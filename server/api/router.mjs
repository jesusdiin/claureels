import { HttpError } from "../helpers/errores.mjs";
import { enviar, leerBody } from "../helpers/http.mjs";
import { rutasReels } from "./routes/reels.mjs";
import { rutasProcesos } from "./routes/procesos.mjs";
import { rutasPerfiles } from "./routes/perfiles.mjs";
import { streamJob } from "./sse.mjs";
import { servirOut } from "./archivos.mjs";

const rutas = [...rutasReels, ...rutasProcesos, ...rutasPerfiles];
const SSE = /^\/api\/jobs\/([0-9a-f-]+)\/events$/;
const ARCHIVO_OUT = /^\/api\/out\/([A-Za-z0-9._-]+)$/;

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
