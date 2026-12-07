import { req } from "./http";
import type { Etapa } from "./types";

/** Lanza un proceso del servidor (voz, still, render, describir, ilustrar, mover). Devuelve el id del trabajo. */
export const jobsApi = {
  lanzar: (slug: string, etapa: Etapa, seg?: number) =>
    req<{ jobId: string }>(
      "POST",
      (etapa === "describir" || etapa === "ilustrar" || etapa === "mover") && seg !== undefined ? `/api/reels/${slug}/${etapa}/${seg}` : `/api/reels/${slug}/${etapa}`,
      seg !== undefined ? { seg } : {},
    ),
};

/** URL del stream SSE del log de un trabajo. */
export const urlEventos = (jobId: string) => `/api/jobs/${jobId}/events`;
