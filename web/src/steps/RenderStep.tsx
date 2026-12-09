import { useEffect, useState } from "react";
import { urlOut } from "../api";
import { LogPanel } from "../components/ui/LogPanel";
import { Button, Card, Field, Input } from "../components/ui";
import { useJob } from "../hooks/useJob";
import type { PasoProps } from "./types";

/** Paso 5: fotograma de control y render final. */
export const RenderStep = ({ slug, detalle, sucio, json, setJson, refrescar }: PasoProps & { refrescar: () => void }) => {
  const [seg, setSeg] = useState(12);
  const [fotoVersion, setFotoVersion] = useState<number | null>(null);
  const [videoVersion, setVideoVersion] = useState<number | null>(null);
  const foto = useJob();
  const render = useJob();
  const portada = useJob();
  const [portadaVersion, setPortadaVersion] = useState<number | null>(null);

  useEffect(() => {
    if (foto.estado === "ok") setFotoVersion(Date.now());
  }, [foto.estado]);
  useEffect(() => {
    if (portada.estado === "ok") {
      setPortadaVersion(Date.now());
      refrescar();
    }
  }, [portada.estado]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (render.estado === "ok") {
      setVideoVersion(Date.now());
      refrescar();
    }
  }, [render.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const fotoUrl = `${urlOut(`still-${slug}-${Number(seg)}s.png`)}?v=${fotoVersion}`;
  const videoUrl = `${urlOut(`boba-reel-${slug}.mp4`)}?v=${videoVersion ?? detalle.tieneRender}`;
  const ocupado = foto.ocupado || render.ocupado || portada.ocupado;
  const portadaUrl = `${urlOut(`portada-${slug}.png`)}?v=${portadaVersion ?? "previa"}`;
  const hayPortada = detalle.tienePortada || portadaVersion !== null;
  const conIlustracion = !!json.portada?.ilustracion;
  const vozDesfasada = !!json.voice && detalle.vozEstado !== "ok";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <Card title="Portada">
          <p className="mb-3 text-xs text-text-muted">
            La miniatura del Reel: Claude elige el título y la escena a partir del guion, la dibuja y se compone con el logo (1080×1920).
          </p>
          <Field label="Título de la portada">
            <Input
              value={json.portada?.titulo ?? ""}
              disabled={!json.portada}
              placeholder="Se escribe al generar la portada"
              onChange={(e) => json.portada && setJson({ ...json, portada: { ...json.portada, titulo: e.target.value } })}
            />
          </Field>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button disabled={sucio || ocupado} title={sucio ? "Guarda los cambios antes" : undefined} onClick={() => portada.lanzar(slug, "portada")}>
              {portada.ocupado ? "Generando…" : json.portada ? "Generar otra portada con Claude" : "Generar portada con Claude"}
            </Button>
            <Button
              disabled={sucio || ocupado || !conIlustracion}
              title={sucio ? "Guarda los cambios antes" : !conIlustracion ? "Primero genera la portada con Claude" : "Vuelve a componer la portada con el título guardado"}
              onClick={() => portada.lanzar(slug, "portada-texto")}
            >
              Actualizar texto
            </Button>
          </div>
          {sucio && json.portada && <p className="mt-2 text-xs text-warning">Guarda los cambios antes de actualizar la portada.</p>}
          {portada.error && <p className="mt-3 text-sm text-danger">{portada.error}</p>}
          <LogPanel lineas={portada.lineas} />
        </Card>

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
        <Card title="Vista de la portada">
          {hayPortada ? (
            <div className="flex flex-col items-center gap-3">
              <img src={portadaUrl} alt={`Portada: ${json.portada?.titulo ?? slug}`} className="aspect-[9/16] max-h-[28rem] rounded-lg object-cover" />
              <a href={portadaUrl} download={`portada-${slug}.png`} className="text-sm font-medium text-accent hover:underline">
                Descargar PNG
              </a>
            </div>
          ) : (
            <p className="text-sm text-text-muted">Todavía no hay portada. Genera una con Claude a partir del guion.</p>
          )}
        </Card>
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
