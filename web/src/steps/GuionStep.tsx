import { useEffect, useState } from "react";
import { GuionEditor } from "../components/GuionEditor";
import { LogPanel } from "../components/ui/LogPanel";
import { Button, Card } from "../components/ui";
import { useJob } from "../hooks/useJob";
import type { PasoProps } from "./types";

/** Paso 2: texto, tiempos e imagen de cada frase. Objetivo: 30–40 s. */
export const GuionStep = ({ slug, detalle, json, setJson, cues, setCues, ir, recargar, sucio }: PasoProps) => {
  const problemas = detalle.problemas ?? [];
  const job = useJob();
  const [version, setVersion] = useState(0);

  // Al terminar, el servidor ya guardó las imágenes en reel.json: se recarga el borrador para no perderlas.
  useEffect(() => {
    if (job.estado === "ok") {
      setVersion(Date.now());
      recargar();
    }
  }, [job.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const duracion = cues.length ? cues[cues.length - 1].end : 0;
  const fuera = cues.length > 0 && (duracion < 30 || duracion > 40);
  return (
    <>
      {problemas.length > 0 && (
        <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          <p className="mb-1 font-medium">Este guion no se puede renderizar todavía:</p>
          <ul className="list-disc space-y-1 pl-5">
            {problemas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <button className="mt-2 text-caramel hover:underline" onClick={() => ir("idea")}>Generar un guion nuevo desde la idea →</button>
        </div>
      )}
      <Card
        title="Frases del guion"
        aside={
          <span className={`text-xs ${fuera ? "text-amber-300" : "text-muted"}`}>
            {cues.length} frases · {duracion.toFixed(1)} s{fuera ? " · objetivo 30–40 s" : ""}
          </span>
        }
      >
        <p className="mb-4 text-xs text-muted">
          Cada frase genera su propia ilustración a partir de su texto. Si cambias un tiempo, la imagen sigue a su frase.
        </p>
        <GuionEditor
          cues={cues}
          motivos={json.motivos ?? []}
          slug={slug}
          ilustraciones={detalle.ilustraciones}
          movimientos={detalle.movimientos}
          svgs={detalle.svgs}
          version={version}
          ocupado={job.ocupado}
          sucio={sucio}
          onIlustrar={(n) => job.lanzar(slug, "ilustrar", n)}
          onMover={(n) => job.lanzar(slug, "mover", n)}
          onChange={(c, m) => {
            setCues(c);
            setJson({ ...json, motivos: m });
          }}
        />
        {cues.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="primary" disabled={sucio || job.ocupado} onClick={() => job.lanzar(slug, "ilustrar")}>
              {job.ocupado ? "Generando imágenes…" : "Generar imágenes de todas las frases"}
            </Button>
            <Button disabled={sucio || job.ocupado || !detalle.ilustraciones.every(Boolean)} title={!detalle.ilustraciones.every(Boolean) ? "Primero genera todas las imágenes" : undefined} onClick={() => job.lanzar(slug, "mover")}>
              Generar movimiento de todas las frases
            </Button>
            {sucio && <span className="text-xs text-amber-200">Guarda o descarta los cambios antes de generar imágenes.</span>}
            <button className="ml-auto text-sm text-caramel hover:underline" onClick={() => ir("diseno")}>
              Siguiente: diseño →
            </button>
          </div>
        )}
        {job.error && <p className="mt-3 text-sm text-red-300">{job.error}</p>}
        <LogPanel lineas={job.lineas} />
      </Card>
    </>
  );
};
