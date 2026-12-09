import { urlPublic } from "../../api";
import { useEditor } from "../contexto";
import { MARGEN } from "./LineaDeTiempo";

/**
 * Pista de escenas: la ilustración de cada frase repetida a lo largo de su clip, como una tira de película.
 * Un punto verde marca las que ya tienen movimiento.
 */
export const PistaEscenas = () => {
  const { cues, zoom, slug, detalle, version, seleccion, seleccionar } = useEditor();
  return (
    <div className="absolute inset-0">
      {cues.map((c, i) => {
        const imagen = !!detalle.ilustraciones[i];
        const movimiento = !!detalle.movimientos[i];
        const url = `${urlPublic(`${slug}/escenas/${detalle.svgs[i] ?? String(i + 1).padStart(2, "0")}.svg`)}?v=${version}`;
        return (
          <button
            key={i}
            type="button"
            onClick={() => seleccionar(i, true)}
            aria-label={`Escena de la frase ${i + 1}: ${imagen ? (movimiento ? "con imagen y movimiento" : "con imagen, sin movimiento") : "sin imagen"}`}
            title={`Escena ${i + 1}${imagen ? "" : " · sin imagen"}${imagen && !movimiento ? " · sin movimiento" : ""}`}
            className={`absolute inset-y-1 overflow-hidden rounded-[5px] border focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
              seleccion === i ? "border-playhead" : imagen ? "border-border" : "border-dashed border-text-muted/40"
            }`}
            style={{
              left: MARGEN + c.start * zoom,
              width: Math.max(6, (c.end - c.start) * zoom),
              backgroundImage: imagen ? `url("${url}")` : undefined,
              backgroundSize: "auto 100%",
              backgroundRepeat: "repeat-x",
              backgroundColor: "var(--surface-alt)",
            }}
          >
            {!imagen && (c.end - c.start) * zoom > 70 && <span className="px-1.5 text-[10px] text-text-muted">Sin imagen</span>}
            {movimiento && <span className="absolute bottom-1 left-1 h-1.5 w-1.5 rounded-full bg-success ring-2 ring-black/40" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
};
