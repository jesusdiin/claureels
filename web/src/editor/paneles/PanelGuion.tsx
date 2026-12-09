import { Button } from "../../components/ui";
import { insertar } from "../../lib/tiempos";
import { useEditor } from "../contexto";
import { useDelFrame } from "../reloj";
import { fraseEn } from "../tiempo";
import { Seccion } from "../Inspector";

const MIN_PALABRAS_ESCENA = 25;

/** Panel Guion: generación en bloque y la lista de frases (clic: seleccionar y llevar el playhead). */
export const PanelGuion = () => {
  const { cues, motivos, detalle, generar, bloqueo, generacion, seleccion, seleccionar, reloj, fps, editarFrases, enCadena, ir } = useEditor();
  const activa = useDelFrame(reloj, (f) => fraseEn(cues, f / fps));
  const conImagen = detalle.ilustraciones.filter(Boolean).length;
  const todasConImagen = cues.length > 0 && detalle.ilustraciones.length >= cues.length && detalle.ilustraciones.every(Boolean);
  const sinDescribir = cues.filter((_, i) => {
    const d = motivos.find((m) => m.cue === i + 1)?.descripcion ?? "";
    return d.trim().split(/\s+/).filter(Boolean).length < MIN_PALABRAS_ESCENA;
  }).length;
  const agregar = (despuesDe: number) => {
    const r = insertar({ cues, motivos }, despuesDe, enCadena);
    editarFrases(r.cues, r.motivos);
    seleccionar(despuesDe + 1, true);
  };

  if (!cues.length) {
    return (
      <div className="px-5 py-10 text-center">
        <p className="text-sm">Este guion todavía no tiene frases.</p>
        <p className="mt-1 text-xs text-text-muted">Escríbelo desde la idea o agrega la primera frase a mano.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button size="sm" variant="primary" onClick={() => ir("idea")}>
            Ir a la idea
          </Button>
          <Button size="sm" onClick={() => agregar(-1)}>
            Agregar una frase
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <Seccion titulo="Generar con Claude" aside={<span className="text-xs tabular-nums text-text-muted">{conImagen} de {cues.length} con imagen</span>}>
        {sinDescribir > 0 && (
          <p className="mb-2.5 text-xs leading-relaxed text-text-muted">
            {sinDescribir === cues.length ? "Ninguna escena" : `${sinDescribir} de ${cues.length} escenas`} sin describir con detalle. Descríbelas antes de generar las imágenes:
            así cada imagen muestra a su protagonista y no se repite.
          </p>
        )}
        <div className="grid gap-1.5">
          <Button size="sm" disabled={!!bloqueo} title={bloqueo ?? "Escribe con Claude qué se ve en cada frase"} onClick={() => generar("describir")}>
            Describir todas las escenas
          </Button>
          <Button size="sm" variant="primary" disabled={!!bloqueo} loading={generacion.ocupado && generacion.etapa === "ilustrar"} title={bloqueo} onClick={() => generar("ilustrar")}>
            Generar imágenes de todas las frases
          </Button>
          <Button
            size="sm"
            disabled={!!bloqueo || !todasConImagen}
            title={bloqueo ?? (!todasConImagen ? "Primero genera todas las imágenes" : undefined)}
            onClick={() => generar("mover")}
          >
            Generar movimiento de todas
          </Button>
        </div>
        {bloqueo && <p className="mt-2 text-xs text-warning">{bloqueo}.</p>}
      </Seccion>

      <ol aria-label="Frases del guion" className="flex-1 py-1">
        {cues.map((c, i) => {
          const sel = seleccion === i;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => seleccionar(i, true)}
                aria-current={sel ? "true" : undefined}
                className={`grid w-full grid-cols-[1.5rem_minmax(0,1fr)_auto] items-start gap-2 border-l-2 px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                  sel ? "border-playhead bg-surface-alt" : activa === i ? "border-pista-frase bg-surface-alt/50" : "border-transparent hover:bg-surface-alt/60"
                }`}
              >
                <span className="pt-px text-xs font-semibold tabular-nums text-text-muted">{i + 1}</span>
                <span className={`line-clamp-2 text-[13px] leading-snug ${c.text ? "text-text" : "text-text-muted italic"}`}>{c.text || "Sin texto"}</span>
                <span className="flex flex-col items-end gap-1 pt-px">
                  <span className="text-[11px] tabular-nums text-text-muted">{(c.end - c.start).toFixed(1)} s</span>
                  <span className="flex gap-1" aria-hidden="true">
                    <span className={`h-1.5 w-1.5 rounded-full ${detalle.ilustraciones[i] ? "bg-accent" : "bg-text-muted/30"}`} title="Imagen" />
                    <span className={`h-1.5 w-1.5 rounded-full ${detalle.movimientos[i] ? "bg-success" : "bg-text-muted/30"}`} title="Movimiento" />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-border px-3 py-2.5">
        <Button size="sm" variant="ghost" className="w-full" onClick={() => agregar(cues.length - 1)}>
          Agregar frase al final
        </Button>
      </div>
    </div>
  );
};
