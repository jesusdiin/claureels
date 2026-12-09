import { useEffect, useState } from "react";
import { urlOut } from "../api";
import { LogPanel } from "../components/ui/LogPanel";
import { Button, Card, Field, Input } from "../components/ui";
import { useJob } from "../hooks/useJob";
import type { PasoProps } from "./types";

/** Paso 5: fotograma de control y render final. */
export const RenderStep = ({ slug, detalle, sucio, json, refrescar }: PasoProps & { refrescar: () => void }) => {
  const [seg, setSeg] = useState(12);
  const [fotoVersion, setFotoVersion] = useState<number | null>(null);
  const [videoVersion, setVideoVersion] = useState<number | null>(null);
  const foto = useJob();
  const render = useJob();

  useEffect(() => {
    if (foto.estado === "ok") setFotoVersion(Date.now());
  }, [foto.estado]);
  useEffect(() => {
    if (render.estado === "ok") {
      setVideoVersion(Date.now());
      refrescar();
    }
  }, [render.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const fotoUrl = `${urlOut(`still-${slug}-${Number(seg)}s.png`)}?v=${fotoVersion}`;
  const videoUrl = `${urlOut(`boba-reel-${slug}.mp4`)}?v=${videoVersion ?? detalle.tieneRender}`;
  const ocupado = foto.ocupado || render.ocupado;
  const vozDesfasada = !!json.voice && detalle.vozEstado !== "ok";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <Card title="Fotograma de control">
          <p className="mb-3 text-xs text-text-muted">Revisa un momento del Reel antes de renderizar todo.</p>
          <div className="flex items-end gap-2">
            <Field label="Segundo">
              <Input type="number" min={0} step="0.5" value={seg} onChange={(e) => setSeg(Number(e.target.value))} className="w-24" />
            </Field>
            <Button disabled={sucio || ocupado} onClick={() => foto.lanzar(slug, "still", seg)}>
              {foto.ocupado ? "Generando…" : "Generar fotograma"}
            </Button>
          </div>
          {foto.error && <p className="mt-3 text-sm text-danger">{foto.error}</p>}
          <LogPanel lineas={foto.lineas} />
        </Card>

        <Card title="Render final">
          {sucio && <p className="mb-3 text-xs text-warning">Guarda los cambios antes de renderizar.</p>}
          {vozDesfasada && <p className="mb-3 text-xs text-warning">La voz no está al día con el guion. Vuelve al paso Audio antes de renderizar.</p>}
          <Button variant="primary" disabled={sucio || ocupado} onClick={() => render.lanzar(slug, "render")}>
            {render.ocupado ? "Renderizando… (puede tardar varios minutos)" : "Renderizar MP4 · 1080×1920"}
          </Button>
          {render.error && <p className="mt-3 text-sm text-danger">{render.error}</p>}
          <LogPanel lineas={render.lineas} />
        </Card>
      </div>

      <div className="min-w-0 space-y-6">
        <Card title="Fotograma">
          {fotoVersion ? (
            <img src={fotoUrl} alt={`Fotograma del segundo ${seg}`} className="w-full rounded-lg" />
          ) : (
            <p className="text-sm text-text-muted">El fotograma aparecerá aquí.</p>
          )}
        </Card>
        <Card title="Video final">
          {detalle.tieneRender || videoVersion ? (
            <video key={videoVersion ?? "previo"} controls className="w-full rounded-lg" src={videoUrl} />
          ) : (
            <p className="text-sm text-text-muted">Todavía no hay MP4 para este Reel.</p>
          )}
        </Card>
      </div>
    </div>
  );
};
