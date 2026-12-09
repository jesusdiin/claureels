import { useEditor } from "../contexto";
import { MARGEN } from "./LineaDeTiempo";

/** Pista de música: una barra por toda la duración con el archivo y el volumen. */
export const PistaMusica = () => {
  const { json, total, zoom } = useEditor();
  if (!json.music?.src) return null;
  const nombre = json.music.src.split("/").pop();
  return (
    <div
      className="absolute inset-y-1 flex items-center overflow-hidden rounded-[4px] border border-pista-musica/60 bg-pista-musica/25 px-2 text-[10px] text-text/80"
      style={{ left: MARGEN, width: total * zoom }}
      title={`${json.music.src} · volumen ${Math.round(json.music.volume * 100)} %`}
    >
      <span className="sticky left-2 truncate">
        {nombre} · {Math.round(json.music.volume * 100)} %
      </span>
    </div>
  );
};

/** Pista de marcas del diseño: teléfono, dato, cierre y etiquetas. Clic: el playhead va a esa marca. */
export const PistaMarcas = () => {
  const { spec, zoom, irASegundo } = useEditor();
  if (!spec) return null;
  const marcas = [
    ...(spec.recording.kind !== "none" ? [{ at: spec.phoneIn, texto: "Sube el teléfono" }] : []),
    { at: spec.statAt, texto: "Dato" },
    { at: spec.endAt, texto: "Cierre" },
    ...spec.labels.map((l) => ({ at: l.at, texto: l.text })),
  ].filter((m) => Number.isFinite(m.at));
  return (
    <div className="absolute inset-0">
      {marcas.map((m, k) => (
        <button
          key={k}
          type="button"
          onClick={() => irASegundo(m.at)}
          title={`${m.texto} · ${m.at.toFixed(1)} s`}
          className="absolute top-1 flex max-w-36 items-center gap-1 rounded-sm px-1 text-[10px] whitespace-nowrap text-text-muted hover:bg-surface-alt hover:text-text"
          style={{ left: MARGEN + m.at * zoom - 4 }}
        >
          <span className="h-2 w-2 shrink-0 rotate-45 bg-accent" aria-hidden="true" />
          <span className="truncate">{m.texto}</span>
        </button>
      ))}
    </div>
  );
};
