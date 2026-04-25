import type { ReelJson } from "../../../src/template/reelSpec";
import { req } from "./http";
import type { Detalle, Propuesta, Resumen } from "./types";

/** Endpoints de los Reels: listar, crear, leer, guardar y pedir una propuesta de guion. */
export const reelsApi = {
  listar: () => req<{ reels: Resumen[] }>("GET", "/api/reels"),
  crear: (slug: string) => req<{ slug: string }>("POST", "/api/reels", { slug }),
  detalle: (slug: string) => req<Detalle>("GET", `/api/reels/${slug}`),
  guardar: (slug: string, json: ReelJson, srt: string) => req<Resumen>("PUT", `/api/reels/${slug}`, { json, srt }),
  propuesta: (slug: string, idea: string) => req<Propuesta>("POST", `/api/reels/${slug}/guion/propuesta`, { idea }),
};
