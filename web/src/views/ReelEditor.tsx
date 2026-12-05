import { useCallback, useEffect, useMemo, useState } from "react";
import type { Cue } from "../../../src/template/types";
import type { ReelJson } from "../../../src/template/reelSpec";
import { parseSrt, stringifySrt } from "../../../src/template/srt";
import { api, type Detalle } from "../api";
import { Button } from "../components/ui";
import { PASOS, Stepper, type Estado, type Paso } from "../components/Stepper";
import { IdeaStep } from "../steps/IdeaStep";
import { GuionStep } from "../steps/GuionStep";
import { DisenoStep } from "../steps/DisenoStep";
import { AudioStep } from "../steps/AudioStep";
import { RenderStep } from "../steps/RenderStep";
import type { PasoProps } from "../steps/types";

/** Estado visible de cada paso, derivado del borrador y de lo que hay en el servidor. */
const estadosDe = (json: ReelJson, cues: Cue[], d: Detalle): Record<Paso, Estado> => {
  const voz: Record<Detalle["vozEstado"], Estado> = {
    none: { tono: "pendiente", texto: "Sin voz" },
    ok: { tono: "ok", texto: "Al día" },
    stale: { tono: "aviso", texto: "Desactualizada" },
    unknown: { tono: "aviso", texto: "Sin registro" },
  };
  return {
    idea: json.idea?.trim() ? { tono: "ok", texto: "Escrita" } : { tono: "pendiente", texto: "Falta la idea" },
    guion: cues.length >= 4
      ? { tono: "ok", texto: `${cues.length} frases` }
      : cues.length
        ? { tono: "aviso", texto: "Pocas frases" }
        : { tono: "pendiente", texto: "Sin frases" },
    diseno: json.recording.kind === "card" && json.stat.value === "0"
      ? { tono: "aviso", texto: "Dato de ejemplo" }
      : { tono: "ok", texto: "Listo" },
    audio: voz[d.vozEstado],
    render: d.tieneRender ? { tono: "ok", texto: "MP4 generado" } : { tono: "pendiente", texto: "Sin render" },
  };
};

const vecino = (paso: Paso, delta: number): Paso | null => {
  const i = PASOS.findIndex((p) => p.id === paso) + delta;
  return PASOS[i]?.id ?? null;
};

export const ReelEditor = ({ slug, paso }: { slug: string; paso: Paso }) => {
  const [guardado, setGuardado] = useState<Detalle | null>(null);
  const [json, setJson] = useState<ReelJson | null>(null);
  const [cues, setCues] = useState<Cue[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  // Carga completa: reemplaza el borrador (se usa al abrir, al descartar y al guardar).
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

  // Solo metadatos del servidor (voz, render): no toca el borrador del usuario.
  const refrescar = useCallback(() => {
    api.detalle(slug).then(setGuardado).catch(() => {});
  }, [slug]);

  useEffect(cargar, [cargar]);

  const sucio = useMemo(() => {
    if (!guardado || !json) return false;
    return JSON.stringify(json) !== JSON.stringify(guardado.json) || stringifySrt(cues) !== stringifySrt(parseSrt(guardado.srt));
  }, [guardado, json, cues]);

  const guardar = async () => {
    if (!json) return;
    setError(null);
    setMensaje(null);
    try {
      await api.guardar(slug, json, stringifySrt(cues));
      setMensaje("Guardado");
      cargar();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (!guardado || !json) return error ? <p className="text-red-300">{error}</p> : <p className="text-muted">Cargando…</p>;

  const estados = estadosDe(json, cues, guardado);
  const ir = (p: Paso) => {
    window.location.hash = `#/reel/${slug}/${p}`;
  };
  const props: PasoProps = { slug, detalle: guardado, json, setJson, cues, setCues, sucio, recargar: cargar, ir };
  const anterior = vecino(paso, -1);
  const siguiente = vecino(paso, 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <a href="#/" className="text-xs text-muted hover:text-caramel">← Reels</a>
          <h1 className="text-2xl font-semibold">{slug}</h1>
          <p className="text-sm text-muted">
            {sucio ? <span className="text-amber-300">Cambios sin guardar</span> : "Todo guardado"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {mensaje && !sucio && <span className="text-sm text-emerald-300">{mensaje}</span>}
          <Button disabled={!sucio} onClick={cargar}>
            Descartar
          </Button>
          <Button variant="primary" disabled={!sucio} onClick={guardar}>
            Guardar cambios
          </Button>
        </div>
      </div>

      <Stepper actual={paso} estados={estados} onIr={ir} />

      {error && <pre className="whitespace-pre-wrap rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</pre>}

      <div key={paso}>
        {paso === "idea" && <IdeaStep {...props} />}
        {paso === "guion" && <GuionStep {...props} />}
        {paso === "diseno" && <DisenoStep {...props} />}
        {paso === "audio" && <AudioStep {...props} refrescar={refrescar} />}
        {paso === "render" && <RenderStep {...props} refrescar={refrescar} />}
      </div>

      <nav className="flex items-center justify-between border-t border-white/10 pt-5">
        {anterior ? (
          <Button onClick={() => ir(anterior)}>← {PASOS.find((p) => p.id === anterior)!.titulo}</Button>
        ) : (
          <span />
        )}
        {siguiente && (
          <Button variant="primary" onClick={() => ir(siguiente)}>
            {PASOS.find((p) => p.id === siguiente)!.titulo} →
          </Button>
        )}
      </nav>
    </div>
  );
};
