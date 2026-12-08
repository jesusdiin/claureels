import { useEffect, useRef, useState } from "react";
import { GuionEditor } from "../components/GuionEditor";
import { LineaDeTiempo } from "../components/guion/LineaDeTiempo";
import { LogPanel } from "../components/ui/LogPanel";
import { Alert, Button, Card, Checkbox } from "../components/ui";
import { useJob } from "../hooks/useJob";
import { encimadas as calcularEncimadas } from "../lib/tiempos";
import type { PasoProps } from "./types";

const MIN_SEG = 30;
const MAX_SEG = 90;
const CLAVE_MOVER = "guion.moverSiguientes";

/** Paso 2: texto, tiempos e imagen de cada frase. Objetivo: 30–90 s, según la idea. */
export const GuionStep = ({ slug, detalle, json, setJson, cues, setCues, ir, recargar, sucio }: PasoProps) => {
  const problemas = detalle.problemas ?? [];
  const job = useJob();
  const [version, setVersion] = useState(0);
  const [mover, setMover] = useState(() => localStorage.getItem(CLAVE_MOVER) !== "0");
  const [resaltada, setResaltada] = useState<number | null>(null);
  const temporizador = useRef<number>(undefined);

  // Al terminar, el servidor ya guardó las imágenes en reel.json: se recarga el borrador para no perderlas.
  useEffect(() => {
    if (job.estado === "ok") {
      setVersion(Date.now());
      recargar();
    }
  }, [job.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const cambiarMover = (v: boolean) => {
    setMover(v);
    localStorage.setItem(CLAVE_MOVER, v ? "1" : "0");
  };

  const irAFrase = (i: number) => {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`frase-${i + 1}`)?.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
    setResaltada(i);
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setResaltada(null), 1600);
  };

  const duracion = cues.length ? cues[cues.length - 1].end : 0;
  const fuera = cues.length > 0 && (duracion < MIN_SEG || duracion > MAX_SEG);
  const encimadas = calcularEncimadas(cues);
  const conImagen = detalle.ilustraciones.filter(Boolean).length;
  // escenas sin describir con detalle: el ilustrador solo vería una línea
  const sinDescribir = cues.filter((_, i) => {
    const d = json.motivos?.find((m) => m.cue === i + 1)?.descripcion ?? "";
    return d.trim().split(/\s+/).filter(Boolean).length < 25;
  }).length;
  const todasConImagen = cues.length > 0 && detalle.ilustraciones.length >= cues.length && detalle.ilustraciones.every(Boolean);

  return (
    <>
      {problemas.length > 0 && (
        <Alert tone="danger" title="Este guion no se puede renderizar todavía:" className="mb-4">
          <ul className="list-disc space-y-1 pl-5">
            {problemas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <button className="mt-2 font-medium text-accent hover:underline" onClick={() => ir("idea")}>
            Generar un guion nuevo desde la idea
          </button>
        </Alert>
      )}

      {sinDescribir > 0 && cues.length > 0 && (
        <Alert tone="info" className="mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {sinDescribir === cues.length ? "Las escenas" : `${sinDescribir} de ${cues.length} escenas`} todavía no tienen una descripción detallada. Descríbelas antes de generar
              las imágenes: así cada imagen muestra a su protagonista y no se repite.
            </span>
            <Button size="sm" disabled={sucio || job.ocupado} title={sucio ? "Guarda los cambios antes" : undefined} onClick={() => job.lanzar(slug, "describir")}>
              Describir todas las escenas
            </Button>
          </div>
        </Alert>
      )}

      <Card
        title="Frases del guion"
        aside={
          cues.length > 0 && (
            <span className="text-right text-sm tabular-nums">
              <span className={`font-semibold ${fuera ? "text-warning" : "text-text"}`}>{duracion.toFixed(1)} s</span>
              <span className="text-text-muted">
                {" "}
                en {cues.length} frases{fuera ? `, el objetivo es de ${MIN_SEG} a ${MAX_SEG} s` : ""}
              </span>
            </span>
          )
        }
      >
        {cues.length > 0 && (
          <div className="mb-5 space-y-4 border-b border-border pb-5">
            <LineaDeTiempo
              cues={cues}
              ilustraciones={detalle.ilustraciones}
              movimientos={detalle.movimientos}
              encimadas={encimadas}
              activa={resaltada}
              onIr={irAFrase}
            />
            <Checkbox
              checked={mover}
              onChange={cambiarMover}
              label="Mover las frases siguientes"
              hint="Al cambiar la duración o el inicio de una frase, o al insertar o quitar una, las que vienen después se recorren solas. Las etiquetas del diseño ancladas a una frase la siguen; las que tienen segundos fijos no."
            />
          </div>
        )}

        <GuionEditor
          cues={cues}
          motivos={json.motivos ?? []}
          mover={mover}
          resaltada={resaltada}
          slug={slug}
          ilustraciones={detalle.ilustraciones}
          movimientos={detalle.movimientos}
          svgs={detalle.svgs}
          version={version}
          ocupado={job.ocupado}
          sucio={sucio}
          onIlustrar={(n) => job.lanzar(slug, "ilustrar", n)}
          onMover={(n) => job.lanzar(slug, "mover", n)}
          onDescribir={(n) => job.lanzar(slug, "describir", n)}
          onChange={(c, m) => {
            setCues(c);
            setJson({ ...json, motivos: m });
          }}
        />

        {job.error && <p className="mt-3 text-sm text-danger">{job.error}</p>}
        <LogPanel lineas={job.lineas} />
      </Card>

      {cues.length > 0 && (
        <div className="sticky bottom-0 z-10 -mx-1 mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface/95 px-4 py-3 shadow-sm backdrop-blur">
          <Button disabled={sucio || job.ocupado} title="Escribe con Claude qué se ve en cada frase: protagonista, entorno, luz y encuadre" onClick={() => job.lanzar(slug, "describir")}>
            Describir todas las escenas
          </Button>
          <Button variant="primary" loading={job.ocupado} disabled={sucio} onClick={() => job.lanzar(slug, "ilustrar")}>
            {job.ocupado ? "Generando…" : "Generar imágenes de todas las frases"}
          </Button>
          <Button
            disabled={sucio || job.ocupado || !todasConImagen}
            title={!todasConImagen ? "Primero genera todas las imágenes" : undefined}
            onClick={() => job.lanzar(slug, "mover")}
          >
            Generar movimiento de todas las frases
          </Button>
          <span className="text-xs text-text-muted tabular-nums">
            {sucio ? <span className="text-warning">Guarda los cambios antes de generar imágenes.</span> : `${conImagen} de ${cues.length} con imagen`}
          </span>
          <Button variant="ghost" className="ml-auto" onClick={() => ir("diseno")}>
            Siguiente: diseño
          </Button>
        </div>
      )}
    </>
  );
};
