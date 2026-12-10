import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PlayerRef } from "@remotion/player";
import type { Cue } from "../../../src/template/types";
import type { ReelJson } from "../../../src/template/reelSpec";
import { buildReelSpec } from "../../../src/template/reelSpec";
import { parseSrt, stringifySrt } from "../../../src/template/srt";
import { perfiles, reelSources } from "../../../src/reels/registry.gen";
import { PERFIL_PREDETERMINADO } from "../../../src/template/perfil";
import { FPS } from "../../../src/theme";
import { api, type Detalle, type Etapa } from "../api";
import { useJob } from "../hooks/useJob";
import { quitar } from "../lib/tiempos";
import { EditorCtx, type Editor, type MotivoFrase, type Pestana } from "./contexto";
import { crearReloj } from "./reloj";
import { limitarZoom } from "./tiempo";
import { TopBar } from "./TopBar";
import { StatusBar } from "./StatusBar";
import { Actividad } from "./Actividad";
import { Visor } from "./Visor";
import { Inspector } from "./Inspector";
import { LineaDeTiempo } from "./timeline/LineaDeTiempo";
import { PanelIdea } from "./paneles/PanelIdea";
import { PanelGuion } from "./paneles/PanelGuion";
import { PanelDiseno } from "./paneles/PanelDiseno";
import { PanelAudio } from "./paneles/PanelAudio";
import { PanelExportar } from "./paneles/PanelExportar";

export type EstadoPestana = { tono: "ok" | "pendiente" | "aviso"; texto: string };

/** Estado visible de cada pestaña, derivado del borrador y de lo que hay en el servidor. */
const estadosDe = (json: ReelJson, cues: Cue[], d: Detalle): Record<Pestana, EstadoPestana> => {
  const voz: Record<Detalle["vozEstado"], EstadoPestana> = {
    none: { tono: "pendiente", texto: "Sin voz" },
    ok: { tono: "ok", texto: "Voz al día" },
    stale: { tono: "aviso", texto: "La voz no coincide con el guion" },
    unknown: { tono: "aviso", texto: "Voz sin registro" },
  };
  return {
    idea: json.idea?.trim() ? { tono: "ok", texto: "Idea escrita" } : { tono: "pendiente", texto: "Falta la idea" },
    guion: cues.length >= 4 ? { tono: "ok", texto: `${cues.length} frases` } : cues.length ? { tono: "aviso", texto: "Pocas frases" } : { tono: "pendiente", texto: "Sin frases" },
    diseno: json.recording.kind === "card" && json.stat.value === "0" ? { tono: "aviso", texto: "Dato de ejemplo" } : { tono: "ok", texto: "Listo" },
    audio: voz[d.vozEstado],
    exportar: d.tieneRender ? { tono: "ok", texto: "MP4 generado" } : { tono: "pendiente", texto: "Sin render" },
  };
};

const CLAVE_CADENA = "guion.moverSiguientes";
const CLAVE_ZOOM = "editor.zoom";
const enCampo = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));

/** Editor de un Reel a pantalla completa: panel, preview, inspector y línea de tiempo. */
export const EditorShell = ({ slug, pestana }: { slug: string; pestana: Pestana }) => {
  const [guardado, setGuardado] = useState<Detalle | null>(null);
  const [json, setJson] = useState<ReelJson | null>(null);
  const [cues, setCues] = useState<Cue[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [enCadena, setEnCadenaEstado] = useState(() => localStorage.getItem(CLAVE_CADENA) !== "0");
  const [zoom, setZoomEstado] = useState(() => limitarZoom(Number(localStorage.getItem(CLAVE_ZOOM)) || 24));
  const [version, setVersion] = useState(0);
  const [actividad, setActividad] = useState(false);
  const [cajon, setCajon] = useState<"panel" | "inspector" | null>(null);

  // useState y no useMemo: sobrevive a la recarga en caliente de Vite (el playhead no vuelve a 0)
  const [reloj] = useState(crearReloj);
  const playerRef = useRef<PlayerRef | null>(null);
  const generacion = useJob();

  const cargar = useCallback(() => {
    api
      .detalle(slug)
      .then((d) => {
        setGuardado(d);
        setJson(d.json);
        setCues(parseSrt(d.srt));
        setError(null);
      })
      .catch((e) => setError((e as Error).message));
  }, [slug]);
  // tras voz, fotograma o render: datos del servidor nuevos y archivos recargados (forma de onda, miniaturas)
  const refrescar = useCallback(() => {
    api
      .detalle(slug)
      .then((d) => {
        setGuardado(d);
        setVersion(Date.now());
      })
      .catch(() => {});
  }, [slug]);
  useEffect(cargar, [cargar]);

  // al terminar una generación, el servidor ya escribió reel.json: se recarga para no perder sus cambios
  useEffect(() => {
    if (generacion.estado === "ok") {
      setVersion(Date.now());
      cargar();
    }
  }, [generacion.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const sucio = useMemo(() => {
    if (!guardado || !json) return false;
    return JSON.stringify(json) !== JSON.stringify(guardado.json) || stringifySrt(cues) !== stringifySrt(parseSrt(guardado.srt));
  }, [guardado, json, cues]);

  const guardar = useCallback(async () => {
    if (!json) return;
    setError(null);
    try {
      await api.guardar(slug, json, stringifySrt(cues));
      setAviso("Guardado");
      cargar();
    } catch (e) {
      setError((e as Error).message);
    }
  }, [slug, json, cues, cargar]);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 2500);
    return () => window.clearTimeout(t);
  }, [aviso]);

  // spec del borrador con los movimientos reales de cada frase (del registro generado)
  const movimientos = useMemo(() => reelSources.find((s) => s.slug === slug)?.movimientos ?? {}, [slug]);
  // perfil de marca del borrador: colores y logo del preview, y qué opciones del café se muestran
  const perfil = perfiles[json?.perfil ?? PERFIL_PREDETERMINADO] ?? perfiles[PERFIL_PREDETERMINADO] ?? {};
  const armado = useMemo(() => {
    if (!json || !cues.length) return { spec: null, error: cues.length ? null : "El guion todavía no tiene frases." };
    try {
      return { spec: buildReelSpec(slug, json, stringifySrt(cues), movimientos, perfil), error: null };
    } catch (e) {
      return { spec: null, error: (e as Error).message };
    }
  }, [slug, json, cues, movimientos, perfil]);

  const total = armado.spec ? armado.spec.durationInFrames / FPS : cues.length ? cues[cues.length - 1].end + 1.1 : 0;

  const irASegundo = useCallback(
    (s: number) => {
      const f = Math.max(0, Math.min(Math.round(s * FPS), Math.round(total * FPS) - 1));
      playerRef.current?.seekTo(f);
      reloj.set(f);
    },
    [reloj, total],
  );
  const seleccionar = useCallback(
    (i: number | null, llevar = false) => {
      setSeleccion(i);
      if (i !== null && llevar && cues[i]) irASegundo(cues[i].start);
    },
    [cues, irASegundo],
  );
  const setEnCadena = (v: boolean) => {
    setEnCadenaEstado(v);
    localStorage.setItem(CLAVE_CADENA, v ? "1" : "0");
  };
  const setZoom = (z: number) => {
    const v = limitarZoom(z);
    setZoomEstado(v);
    localStorage.setItem(CLAVE_ZOOM, String(v));
  };
  const ir = (p: Pestana) => {
    window.location.hash = `#/reel/${slug}/${p}`;
    setCajon("panel");
  };

  // la selección no puede quedar fuera del guion (al quitar frases o recargar)
  useEffect(() => {
    if (seleccion !== null && seleccion >= cues.length) setSeleccion(cues.length ? cues.length - 1 : null);
  }, [cues.length, seleccion]);

  const motivos = json?.motivos ?? [];
  const editarFrases = (c: Cue[], m: MotivoFrase[]) => {
    setCues(c);
    if (json) setJson({ ...json, motivos: m });
  };
  const bloqueo = sucio ? "Guarda los cambios antes de generar" : generacion.ocupado ? "Hay un trabajo en curso" : undefined;
  const generar = (etapa: Etapa, n?: number) => {
    setActividad(true);
    generacion.lanzar(slug, etapa, n);
  };

  // atajos de teclado (ninguno mientras se escribe en un campo, salvo ⌘S)
  const atajos = useRef<(e: KeyboardEvent) => void>(() => {});
  atajos.current = (e: KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (sucio) guardar();
      return;
    }
    if (enCampo(e.target)) return;
    const p = playerRef.current;
    const f = reloj.get();
    if (e.key === " ") {
      e.preventDefault();
      p?.toggle();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const paso = (e.shiftKey ? FPS : 1) * (e.key === "ArrowLeft" ? -1 : 1);
      irASegundo((f + paso) / FPS);
    } else if (e.key === "Home") irASegundo(0);
    else if (e.key === "End") irASegundo(total);
    else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && cues.length) {
      e.preventDefault();
      const base = seleccion ?? -1;
      seleccionar(Math.max(0, Math.min(cues.length - 1, base + (e.key === "ArrowUp" ? -1 : 1))), true);
    } else if ((e.key === "Delete" || e.key === "Backspace") && seleccion !== null) {
      e.preventDefault();
      const r = quitar({ cues, motivos }, seleccion, enCadena);
      editarFrases(r.cues, r.motivos);
    } else if (mod && (e.key === "=" || e.key === "+" || e.key === "-")) {
      e.preventDefault();
      setZoom(zoom * (e.key === "-" ? 1 / 1.25 : 1.25));
    } else if (e.key === "Escape") setSeleccion(null);
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => atajos.current(e);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  if (!guardado || !json) {
    return (
      <div className="editor flex h-dvh items-center justify-center bg-canvas text-sm text-text-muted">
        {error ? <p className="max-w-md text-danger">{error}</p> : "Abriendo el reel…"}
      </div>
    );
  }

  const editor: Editor = {
    slug,
    detalle: guardado,
    json,
    setJson,
    cues,
    setCues,
    editarFrases,
    motivos,
    sucio,
    guardar,
    recargar: cargar,
    refrescar,
    ir,
    perfil,
    spec: armado.spec,
    errorSpec: armado.error,
    fps: FPS,
    total,
    reloj,
    playerRef,
    reproduciendo,
    irASegundo,
    seleccion,
    seleccionar,
    enCadena,
    setEnCadena,
    zoom,
    setZoom,
    generacion,
    generar,
    version,
    bloqueo,
  };
  const estados = estadosDe(json, cues, guardado);
  const lateral = "max-lg:fixed max-lg:inset-y-11 max-lg:z-30 max-lg:w-[min(380px,92vw)] max-lg:shadow-2xl max-lg:transition-transform motion-reduce:transition-none";

  return (
    <EditorCtx.Provider value={editor}>
      <div className="editor grid h-dvh grid-rows-[2.75rem_minmax(0,1fr)_auto_1.75rem] overflow-hidden bg-canvas text-text">
        <TopBar pestana={pestana} estados={estados} cajon={cajon} onCajon={setCajon} />

        <div className="relative grid min-h-0 lg:grid-cols-[22rem_minmax(0,1fr)_21rem]">
          <aside
            aria-label="Panel"
            className={`@container min-h-0 overflow-y-auto border-r border-border bg-surface ${lateral} max-lg:left-0 ${cajon === "panel" ? "" : "max-lg:-translate-x-full"}`}
          >
            {pestana === "idea" && <PanelIdea />}
            {pestana === "guion" && <PanelGuion />}
            {pestana === "diseno" && <PanelDiseno />}
            {pestana === "audio" && <PanelAudio />}
            {pestana === "exportar" && <PanelExportar />}
          </aside>

          <Visor onReproduciendo={setReproduciendo} />

          <aside
            aria-label="Inspector"
            className={`min-h-0 overflow-y-auto border-l border-border bg-surface ${lateral} max-lg:right-0 ${cajon === "inspector" ? "" : "max-lg:translate-x-full"}`}
          >
            <Inspector />
          </aside>

          {cajon && <button type="button" aria-label="Cerrar panel" className="fixed inset-0 top-11 z-20 bg-black/40 lg:hidden" onClick={() => setCajon(null)} />}
        </div>

        <LineaDeTiempo />

        <StatusBar aviso={aviso} error={error} actividad={actividad} onActividad={() => setActividad((v) => !v)} />
        {actividad && <Actividad onCerrar={() => setActividad(false)} />}
      </div>
    </EditorCtx.Provider>
  );
};
