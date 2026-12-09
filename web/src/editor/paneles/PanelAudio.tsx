import { useEffect } from "react";
import { urlPublic } from "../../api";
import { Button, LogPanel } from "../../components/ui";
import { useJob } from "../../hooks/useJob";
import { useEditor } from "../contexto";
import { Seccion } from "../Inspector";

const AVISO = {
  none: { tono: "text-text-muted", texto: "Todavía no hay voz. Se genera con ElevenLabs a partir del guion guardado." },
  ok: { tono: "text-success", texto: "La voz está al día con el guion." },
  stale: { tono: "text-warning", texto: "El guion cambió después de generar la voz. Genérala de nuevo para que coincidan." },
  unknown: { tono: "text-warning", texto: "Hay una voz sin registro del guion. Genérala de nuevo para registrarla." },
} as const;

/** Panel Audio: voz en off (ElevenLabs) y si se usa en el video. La forma de onda está en la línea de tiempo. */
export const PanelAudio = () => {
  const { slug, detalle, json, setJson, sucio, refrescar, version } = useEditor();
  const job = useJob();
  useEffect(() => {
    if (job.estado === "ok") refrescar();
  }, [job.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const aviso = AVISO[detalle.vozEstado];
  return (
    <div>
      <Seccion titulo="Voz en off">
        <p className={`text-xs leading-relaxed ${aviso.tono}`}>{aviso.texto}</p>
        <Button size="sm" variant="primary" className="mt-3 w-full" disabled={sucio} loading={job.ocupado} title={sucio ? "Guarda los cambios antes" : undefined} onClick={() => job.lanzar(slug, "voz")}>
          {job.ocupado ? "Generando la voz…" : detalle.tieneVoz ? "Generar la voz de nuevo" : "Generar la voz"}
        </Button>
        {sucio && <p className="mt-2 text-xs text-warning">Guarda los cambios del guion antes de generar la voz.</p>}
        {job.error && <p className="mt-2 text-xs text-danger">{job.error}</p>}
        <LogPanel lineas={job.lineas} />
      </Seccion>

      <Seccion titulo="En el video">
        {detalle.tieneVoz && <audio key={job.estado + version} controls className="mb-3 w-full" src={`${urlPublic(`${slug}/voz.mp3`)}?v=${version}-${job.estado}`} />}
        <label className="flex items-start gap-2.5 text-[13px]">
          <input type="checkbox" className="mt-0.5" checked={!!json.voice} onChange={(e) => setJson({ ...json, voice: e.target.checked ? { src: `${slug}/voz.mp3` } : undefined })} />
          <span>
            Usar la voz en off
            <span className="block text-xs text-text-muted">Con voz, la música baja sola.</span>
          </span>
        </label>
      </Seccion>
    </div>
  );
};
