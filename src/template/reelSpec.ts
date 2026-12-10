import React from "react";
import { FPS } from "../theme";
import { marcaDe, type Perfil } from "./perfil";
import { parseSrt } from "./srt";
import type { ReelSpec } from "./types";
import { CorteScreen } from "../reels/CorteScreen";
import { CardScreen } from "./CardScreen";
import type { Movimiento } from "./escenas/movimiento";

/**
 * Tiempo de un Reel: segundos absolutos, o una referencia a una frase del guion.
 *   3.5                      → 3.5 s
 *   { "cue": 2, "offset": 1.1 } → 1.1 s después de que empieza la frase 2 (numeradas desde 1)
 */
export type TimeRef = number | { cue: number; offset?: number };

/** Forma de reels/<slug>/reel.json */
export type ReelJson = {
  /** perfil de marca o nicho (perfiles/<id>/); sin él, el predeterminado (boba) */
  perfil?: string;
  /** la idea original del Reel (la escribe el portal en el paso Idea) */
  idea?: string;
  /** duración en segundos; si falta, es el fin de la última frase + 1.1 s */
  durationSec?: number;
  hookLabel?: { text: string; value?: string };
  queue?: number;
  night?: boolean;
  /** fondo: la barra ("cafe", por defecto para los Reels existentes), motivos por frase o liso */
  escena?: "cafe" | "motivos" | "ninguna";
  /** portada (miniatura): título y escena que escribió Claude a partir del guion, y su ilustración (public/<slug>/portada.svg) */
  portada?: { titulo: string; protagonista?: string; personajes?: string[]; descripcion?: string; ilustracion?: string };
  /** motivo que aparece al empezar una frase; sigue vigente hasta el siguiente */
  motivos?: { cue: number; offset?: number; motivo: string; descripcion?: string; titulo?: string; protagonista?: string; personajes?: string[]; encuadre?: string; objeto?: string; widget?: import("./escenas/widgets").Widget; ilustracion?: string }[];
  phoneIn: TimeRef;
  statAt: TimeRef;
  endAt: TimeRef;
  labels: { at: TimeRef; dur: number; text: string; value?: string; y?: number }[];
  recording:
    | { kind: "video"; src: string; durationFrames: number; startAt: number /* segundos */ }
    | { kind: "mock"; screen: keyof typeof SCREENS }
    /** tarjeta generada desde stat y labels (por defecto para Reels nuevos) */
    | { kind: "card" }
    /** sin teléfono */
    | { kind: "none" };
  stat: { value: string; unit: string; caption: string };
  endCard: { tagline: string; cta: string; fine: string; logo?: boolean };
  music: { src: string; volume: number };
  voice?: { src: string; volume?: number };
};

/** Pantallas maqueta disponibles para recording.kind = "mock". */
export const SCREENS = {
  "corte-de-caja": (f: number) => React.createElement(CorteScreen, { f }),
};

const pascal = (slug: string) => slug.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");

/** Convierte un TimeRef en segundos absolutos usando las frases del guion. */
const resolve = (t: TimeRef, cues: ReturnType<typeof parseSrt>): number => {
  if (typeof t === "number") return t;
  const cue = cues[t.cue - 1];
  if (!cue) throw new Error(`Referencia a la frase ${t.cue}, pero el guion tiene ${cues.length}`);
  return cue.start + (t.offset ?? 0);
};

const construirGrabacion = (json: ReelJson): ReelSpec["recording"] => {
  const r = json.recording;
  switch (r.kind) {
    case "video":
      return { kind: "video", src: r.src, durationInFrames: r.durationFrames, startAt: Math.round(r.startAt * FPS) };
    case "mock":
      return { kind: "mock", render: SCREENS[r.screen] };
    case "card": {
      const data = {
        caption: json.stat.caption,
        value: json.stat.value,
        unit: json.stat.unit,
        rows: json.labels.map((l) => ({ label: l.text, value: l.value })),
      };
      return { kind: "mock", render: (f) => React.createElement(CardScreen, { f, data }) };
    }
    case "none":
      return { kind: "none" };
  }
};

/** Cada motivo dura hasta el inicio del siguiente motivo asignado (o hasta el final). */
const motivosConFin = (json: ReelJson, cues: ReturnType<typeof parseSrt>, duration: number, movimientos: Record<string, Movimiento>) => {
  const ms = (json.motivos ?? [])
    .map((m) => ({ at: resolve({ cue: m.cue, offset: m.offset }, cues), motivo: m.motivo, objeto: m.objeto, widget: m.widget, ilustracion: m.ilustracion, movimiento: movimientos[numeroDeFrase(m.ilustracion)] }))
    .sort((a, b) => a.at - b.at);
  return ms.map((m, i) => ({ ...m, until: ms[i + 1]?.at ?? duration }));
};

/** Número de frase de una ilustración ("slug/escenas/03.svg" → "03"). */
const numeroDeFrase = (ilustracion?: string) => ilustracion?.match(/escenas\/(\d+)\.svg$/)?.[1] ?? "";

/** Construye el ReelSpec que consume la plantilla. `movimientos` son las funciones de movimiento por frase ("01", "02"…), generadas en reels/<slug>/movimiento/. */
export const buildReelSpec = (slug: string, json: ReelJson, srt: string, movimientos: Record<string, Movimiento> = {}, perfil?: Partial<Perfil> | null): ReelSpec => {
  const cues = parseSrt(srt);
  const duration = json.durationSec ?? cues[cues.length - 1].end + 1.1;
  const recording = construirGrabacion(json);

  return {
    id: pascal(slug),
    durationInFrames: Math.round(duration * FPS),
    cues,
    hookLabel: json.hookLabel,
    queue: json.queue,
    night: json.night,
    escena: json.escena ?? "cafe",
    motivos: motivosConFin(json, cues, duration, movimientos),
    phoneIn: resolve(json.phoneIn, cues),
    statAt: resolve(json.statAt, cues),
    endAt: resolve(json.endAt, cues),
    labels: json.labels.map((l) => {
      const at = resolve(l.at, cues);
      return { at, until: at + l.dur, text: l.text, value: l.value, y: l.y };
    }),
    recording,
    stat: json.stat,
    endCard: json.endCard,
    music: json.music,
    voice: json.voice,
    marca: marcaDe(perfil),
    portada: json.portada?.ilustracion ? { titulo: json.portada.titulo ?? "", ilustracion: json.portada.ilustracion } : undefined,
  };
};
