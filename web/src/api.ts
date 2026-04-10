import type { ReelJson } from "../../src/template/reelSpec";

export type VozEstado = "none" | "ok" | "stale" | "unknown";
export type Resumen = {
  slug: string;
  /** por qué el guion guardado no se puede renderizar; vacío si está listo */
  problemas: string[];
  /** una marca por frase: ¿ya tiene su ilustración? */
  ilustraciones: boolean[];
  movimientos: boolean[];
  svgs: string[];
  frases: number;
  durationSec: number | null;
  tieneVoz: boolean;
  vozEstado: VozEstado;
  tieneRender: boolean;
};
export type Detalle = Resumen & { json: ReelJson; srt: string };
export type Propuesta = {
  ok: boolean;
  errores: string[];
  /** avisos que no bloquean: p. ej., frases parecidas a las de otro Reel */
  avisos: string[];
  srt: string;
  cues: number;
  titulo: string;
  frases: { texto: string; segundos: number; motivo?: string }[];
  json: Partial<ReelJson> | null;
};
export type Etapa = "voz" | "still" | "render" | "ilustrar" | "mover";

async function req<T>(method: string, url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error ?? r.statusText);
  return data as T;
}

export const api = {
  listar: () => req<{ reels: Resumen[] }>("GET", "/api/reels"),
  crear: (slug: string) => req<{ slug: string }>("POST", "/api/reels", { slug }),
  detalle: (slug: string) => req<Detalle>("GET", `/api/reels/${slug}`),
  guardar: (slug: string, json: ReelJson, srt: string) => req<Resumen>("PUT", `/api/reels/${slug}`, { json, srt }),
  propuesta: (slug: string, idea: string) => req<Propuesta>("POST", `/api/reels/${slug}/guion/propuesta`, { idea }),
  lanzar: (slug: string, etapa: Etapa, seg?: number) =>
    req<{ jobId: string }>("POST", (etapa === "ilustrar" || etapa === "mover") && seg !== undefined ? `/api/reels/${slug}/${etapa}/${seg}` : `/api/reels/${slug}/${etapa}`, seg !== undefined ? { seg } : {}),
};

export const urlEventos = (jobId: string) => `/api/jobs/${jobId}/events`;
export const urlOut = (archivo: string) => `/api/out/${archivo}`;
/** Archivos de public/ (voz, grabaciones) servidos por Vite. */
export const urlPublic = (ruta: string) => `/${ruta}`;
