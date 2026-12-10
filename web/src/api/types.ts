import type { ReelJson } from "../../../src/template/reelSpec";

export type VozEstado = "none" | "ok" | "stale" | "unknown";
export type Resumen = {
  slug: string;
  /** id del perfil de marca (perfiles/<id>/) */
  perfil: string;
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
  tienePortada: boolean;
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
/** Procesos que lanzan un trabajo en el servidor (con log en vivo). */
export type Etapa = "voz" | "still" | "render" | "describir" | "ilustrar" | "mover" | "portada" | "portada-texto";
