import { useEffect, useState } from "react";
import { urlPublic } from "../api";
import { LogPanel } from "../components/ui/LogPanel";
import { Button, Card } from "../components/ui";
import { useJob } from "../hooks/useJob";
import type { PasoProps } from "./types";

const AVISO = {
  none: { tono: "text-text-muted", texto: "Aún no hay voz. Se genera con ElevenLabs a partir del guion." },
  ok: { tono: "text-success", texto: "✓ La voz está al día con el guion actual." },
  stale: { tono: "text-warning", texto: "⚠ El guion cambió después de generar la voz. Genera de nuevo para que coincidan." },
  unknown: { tono: "text-warning", texto: "Hay una voz sin registro del guion. Genérala de nuevo para registrarla." },
} as const;

/** Paso 4: la voz en off. Se genera del guion guardado y se marca si queda desactualizada. */
export const AudioStep = ({ slug, detalle, json, setJson, sucio, refrescar, ir }: PasoProps & { refrescar: () => void }) => {
  const job = useJob();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (job.estado === "ok") {
      setVersion(Date.now());
      refrescar();
    }
  }, [job.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const aviso = AVISO[detalle.vozEstado];
  const tieneVoz = detalle.tieneVoz;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] [&>*]:min-w-0">
      <Card title="Voz en off">
        <p className={`text-sm ${aviso.tono}`}>{aviso.texto}</p>
        {sucio && <p className="mt-3 text-xs text-warning">Guarda los cambios del guion antes de generar la voz.</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={sucio || job.ocupado} onClick={() => job.lanzar(slug, "voz")}>
            {job.ocupado ? "Generando voz…" : tieneVoz ? "Regenerar voz" : "Generar voz"}
          </Button>
          <Button onClick={() => ir("render")}>Siguiente: render →</Button>
        </div>
        {job.error && <p className="mt-3 text-sm text-danger">{job.error}</p>}
        <LogPanel lineas={job.lineas} />
      </Card>

      <Card title="Escuchar">
        {tieneVoz ? (
          <audio key={version} controls className="w-full" src={`${urlPublic(`${slug}/voz.mp3`)}?v=${version}`} />
        ) : (
          <p className="text-sm text-text-muted">Cuando generes la voz podrás escucharla aquí.</p>
        )}
        <label className="mt-6 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={!!json.voice}
            onChange={(e) => setJson({ ...json, voice: e.target.checked ? { src: `${slug}/voz.mp3` } : undefined })}
          />
          <span>
            Usar la voz en off en el video
            <span className="block text-xs text-text-muted">Con voz, la música baja sola. Se aplica al guardar.</span>
          </span>
        </label>
      </Card>
    </div>
  );
};
