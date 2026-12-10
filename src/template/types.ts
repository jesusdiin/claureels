import type React from "react";

/** Una línea del guion (normalmente viene del .srt). Tiempos en segundos. */
export type Cue = { start: number; end: number; text: string };

/** Etiqueta de dato: texto en tinta y valor en caramelo, p. ej. "Cambio:" + "$18". */
export type DataLabel = {
  at: number; // segundo en que aparece
  until: number; // segundo en que se va
  text: string;
  value?: string;
  /** posición vertical del centro en px (1920 de alto). Por defecto, sobre el teléfono. */
  y?: number;
};

export type Recording =
  | {
      kind: "video";
      src: string; // ruta dentro de public/
      durationInFrames: number;
      /** fotograma del Reel en el que empieza la grabación */
      startAt: number;
    }
  | { kind: "mock"; render: (frame: number) => React.ReactNode }
  /** sin teléfono: la escena solo muestra el guion y el dato grande */
  | { kind: "none" };

export type ReelSpec = {
  id: string;
  durationInFrames: number;
  cues: Cue[];
  /** Escena 1 (café): etiqueta que acompaña el gancho */
  hookLabel?: { text: string; value?: string };
  /** cuándo sube el teléfono y cuándo empieza el cierre (segundos) */
  phoneIn: number;
  statAt: number;
  endAt: number;
  labels: DataLabel[];
  recording: Recording;
  stat: { value: string; unit: string; caption: string };
  /** logo: solo si el Reel lo pide (por defecto no aparece) */
  endCard: { tagline: string; cta: string; fine: string; logo?: boolean };
  music: { src: string; volume: number };
  /** voz en off (mp3/wav en public/). Si falta, el Reel sale solo con música. */
  voice?: { src: string; volume?: number };
  /** fondo: la barra del café ("cafe"), motivos ilustrados por frase ("motivos") o liso ("ninguna") */
  escena?: "cafe" | "motivos" | "ninguna";
  /** motivo que aparece al empezar cada frase (segundos absolutos) */
  motivos?: { at: number; until: number; motivo: string; objeto?: string; widget?: import("./escenas/widgets").Widget; ilustracion?: string; movimiento?: import("./escenas/movimiento").Movimiento }[];
  /** portada (miniatura) del Reel, si ya se generó su ilustración */
  portada?: import("./Portada").PortadaSpec;
  /** colores y logo del perfil de marca (perfiles/<id>/perfil.json) */
  marca?: import("./perfil").Marca;
  /** cuántas personas hay en la fila del café */
  queue?: number;
  /** puerta con calle de noche */
  night?: boolean;
};
