import { obtenerJob } from "../jobs/trabajos.mjs";
import { enviar } from "../helpers/http.mjs";

/** Stream SSE del log de un trabajo: primero lo ya escrito, luego lo nuevo, y un evento "done" al terminar. */
export const streamJob = (req, res, id) => {
  const job = obtenerJob(id);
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
