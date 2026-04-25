import { randomUUID } from "node:crypto";
import { HttpError } from "../helpers/errores.mjs";

// Trabajos largos (voz, still, render, ilustrar, mover): uno a la vez; el log llega por SSE.
const jobs = new Map();
let activo = null;

export const obtenerJob = (id) => jobs.get(id);

/** Inicia fn(onLine) en segundo plano y devuelve el trabajo. Lanza 409 si ya hay uno en marcha. */
export const crearJob = (nombre, fn) => {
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
