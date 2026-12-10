import type { ReelJson } from "../../../src/template/reelSpec";
import { req } from "./http";
import type { Detalle, Propuesta, Resumen } from "./types";

/** Endpoints de los Reels: listar, crear, leer, guardar y pedir una propuesta de guion. */
export const reelsApi = {
  listar: () => req<{ reels: Resumen[] }>("GET", "/api/reels"),
  crear: (slug: string, perfil: string) => req<{ slug: string }>("POST", "/api/reels", { slug, perfil }),
  detalle: (slug: string) => req<Detalle>("GET", `/api/reels/${slug}`),
  guardar: (slug: string, json: ReelJson, srt: string) => req<Resumen>("PUT", `/api/reels/${slug}`, { json, srt }),
  /** `perfil`: el elegido en el editor, aunque no esté guardado */
  propuesta: (slug: string, idea: string, perfil?: string) => req<Propuesta>("POST", `/api/reels/${slug}/guion/propuesta`, { idea, perfil }),
};
