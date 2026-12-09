import { useEditor } from "./contexto";

const NOMBRE: Record<string, string> = { describir: "Describiendo escenas", ilustrar: "Generando imágenes", mover: "Generando movimiento" };

/** Barra de estado: guardado, trabajo en curso (abre Actividad), duración y problemas del guion. */
export const StatusBar = ({ aviso, error, actividad, onActividad }: { aviso: string | null; error: string | null; actividad: boolean; onActividad: () => void }) => {
  const { sucio, generacion, cues, total, detalle, seleccionar } = useEditor();
  const problemas = detalle.problemas ?? [];
  const ultima = generacion.lineas[generacion.lineas.length - 1]?.replace(/^@\d+ /, "");
  const trabajo =
    generacion.estado === "ejecutando"
      ? `${NOMBRE[generacion.etapa ?? ""] ?? "Trabajando"}… ${ultima ?? ""}`
      : generacion.estado === "error"
        ? "El último trabajo falló: abre Actividad para ver por qué"
        : generacion.estado === "ok"
          ? "Trabajo terminado"
          : null;

  return (
    <footer className="flex min-w-0 items-center gap-4 border-t border-border bg-surface px-3 text-xs text-text-muted">
      <span className={error ? "text-danger" : sucio ? "text-warning" : aviso ? "text-success" : ""} role="status">
        {error ? `No se guardó: ${error.split("\n")[0]}` : sucio ? "Cambios sin guardar" : aviso ?? "Todo guardado"}
      </span>

      <button
        type="button"
        onClick={onActividad}
        aria-expanded={actividad}
        className={`min-w-0 flex-1 truncate rounded px-2 py-0.5 text-left hover:bg-surface-alt hover:text-text ${
          generacion.estado === "error" ? "text-danger" : generacion.estado === "ejecutando" ? "text-accent" : ""
        }`}
      >
        {trabajo ?? (actividad ? "Ocultar actividad" : "Actividad")}
      </button>

      {problemas.length > 0 && (
        <button type="button" className="text-danger hover:underline" onClick={() => seleccionar(null)} title={problemas.join("\n")}>
          {problemas.length === 1 ? "1 problema" : `${problemas.length} problemas`} para renderizar
        </button>
      )}
      <span className="tabular-nums">
        {cues.length} frases · {total.toFixed(1)} s
      </span>
    </footer>
  );
};
