import { LogPanel } from "../components/ui";
import { useEditor } from "./contexto";

/** Cajón con el log de los trabajos de generación (una columna por trabajo en paralelo). */
export const Actividad = ({ onCerrar }: { onCerrar: () => void }) => {
  const { generacion } = useEditor();
  return (
    <section
      aria-label="Actividad"
      className="fixed right-3 bottom-9 z-40 flex max-h-[45vh] w-[min(56rem,calc(100vw-1.5rem))] flex-col rounded-lg border border-border bg-surface shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-border px-3 py-2">
        <h2 className="text-[13px] font-medium">Actividad</h2>
        <button type="button" onClick={onCerrar} className="rounded px-2 py-0.5 text-xs text-text-muted hover:bg-surface-alt hover:text-text">
          Cerrar
        </button>
      </header>
      <div className="min-h-0 overflow-y-auto px-3 pb-3">
        {generacion.error && <p className="mt-3 text-sm text-danger">{generacion.error}</p>}
        {generacion.lineas.length ? (
          <LogPanel lineas={generacion.lineas} />
        ) : (
          <p className="py-6 text-center text-xs text-text-muted">Aquí verás el avance cuando describas escenas o generes imágenes y movimiento.</p>
        )}
      </div>
    </section>
  );
};
