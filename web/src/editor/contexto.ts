import { createContext, useContext, type RefObject } from "react";
import type { PlayerRef } from "@remotion/player";
import type { Cue, ReelSpec } from "../../../src/template/types";
import type { ReelJson } from "../../../src/template/reelSpec";
import type { Detalle, Etapa } from "../api";
import type { useJob } from "../hooks/useJob";
import type { Reloj } from "./reloj";

export type MotivoFrase = NonNullable<ReelJson["motivos"]>[number];
export type Pestana = "idea" | "guion" | "diseno" | "audio" | "exportar";

/** Todo lo que comparten el preview, la línea de tiempo, el inspector y los paneles. */
export type Editor = {
  slug: string;
  detalle: Detalle;
  json: ReelJson;
  setJson: (j: ReelJson) => void;
  cues: Cue[];
  setCues: (c: Cue[]) => void;
  /** cambia frases y motivos a la vez (insertar, quitar, mover tiempos) */
  editarFrases: (cues: Cue[], motivos: MotivoFrase[]) => void;
  motivos: MotivoFrase[];
  sucio: boolean;
  guardar: () => Promise<void>;
  /** vuelve a leer el reel guardado (descarta el borrador) */
  recargar: () => void;
  /** solo los datos del servidor (voz, render), sin tocar el borrador */
  refrescar: () => void;
  ir: (p: Pestana) => void;

  /** perfil de marca del borrador (del registro) */
  perfil: Partial<import("../../../src/template/perfil").Perfil>;
  /** spec del borrador (el mismo que usa el render) o el error que impide armarlo */
  spec: ReelSpec | null;
  errorSpec: string | null;
  fps: number;
  /** duración total en segundos */
  total: number;

  reloj: Reloj;
  playerRef: RefObject<PlayerRef | null>;
  reproduciendo: boolean;
  irASegundo: (s: number) => void;

  seleccion: number | null;
  /** selecciona una frase; con `llevar`, el playhead va a su inicio */
  seleccionar: (i: number | null, llevar?: boolean) => void;

  /** con el ajuste en cadena, un cambio de tiempo recorre las frases siguientes */
  enCadena: boolean;
  setEnCadena: (v: boolean) => void;
  zoom: number;
  setZoom: (z: number) => void;

  /** trabajos de generación de frases (describir, ilustrar, mover); su log va en Actividad */
  generacion: ReturnType<typeof useJob>;
  generar: (etapa: Etapa, n?: number) => void;
  /** cambia al terminar un trabajo, para refrescar las miniaturas */
  version: number;
  /** por qué no se puede generar ahora (cambios sin guardar o un trabajo en curso) */
  bloqueo?: string;
};

export const EditorCtx = createContext<Editor | null>(null);

export const useEditor = () => {
  const e = useContext(EditorCtx);
  if (!e) throw new Error("useEditor fuera del editor");
  return e;
};
