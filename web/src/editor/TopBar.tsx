import { Button } from "../components/ui";
import { useEditor, type Pestana } from "./contexto";
import type { EstadoPestana } from "./EditorShell";

const PESTANAS: { id: Pestana; titulo: string }[] = [
  { id: "idea", titulo: "Idea" },
  { id: "guion", titulo: "Guion" },
  { id: "diseno", titulo: "Diseño" },
  { id: "audio", titulo: "Audio" },
  { id: "exportar", titulo: "Exportar" },
];

const PUNTO = { ok: "bg-success", pendiente: "bg-text-muted/40", aviso: "bg-warning" } as const;

/** Barra superior: volver, nombre del reel, pestañas del panel con su estado, y guardar. */
export const TopBar = ({
  pestana,
  estados,
  cajon,
  onCajon,
}: {
  pestana: Pestana;
  estados: Record<Pestana, EstadoPestana>;
  cajon: "panel" | "inspector" | null;
  onCajon: (c: "panel" | "inspector" | null) => void;
}) => {
  const { slug, sucio, guardar, recargar, ir } = useEditor();
  return (
    <header className="flex min-w-0 items-center gap-3 border-b border-border bg-surface px-3">
      <a href="#/" className="shrink-0 rounded px-1.5 py-1 text-sm whitespace-nowrap text-text-muted hover:bg-surface-alt hover:text-text" title="Volver a la lista de reels">
        ← Reels
      </a>
      <h1 className="flex min-w-0 items-center gap-2 text-sm font-semibold">
        <span className="truncate">{slug}</span>
        {sucio && <span className="h-2 w-2 shrink-0 rounded-full bg-warning" title="Cambios sin guardar" aria-label="Cambios sin guardar" />}
      </h1>

      <nav aria-label="Pestañas del panel" className="mx-auto flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg bg-canvas p-0.5">
        {PESTANAS.map((p) => {
          const activa = p.id === pestana;
          const e = estados[p.id];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => ir(p.id)}
              aria-current={activa ? "page" : undefined}
              title={e.texto}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                activa ? "bg-surface-alt font-medium text-text shadow-sm" : "text-text-muted hover:text-text"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${PUNTO[e.tono]}`} aria-hidden="true" />
              {p.titulo}
            </button>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button size="sm" variant="ghost" className="lg:hidden" aria-expanded={cajon === "inspector"} onClick={() => onCajon(cajon === "inspector" ? null : "inspector")}>
          Inspector
        </Button>
        <Button size="sm" variant="ghost" className="lg:hidden" aria-expanded={cajon === "panel"} onClick={() => onCajon(cajon === "panel" ? null : "panel")}>
          Panel
        </Button>
        <Button size="sm" variant="ghost" disabled={!sucio} onClick={recargar} title="Vuelve a lo último guardado">
          Descartar
        </Button>
        <Button size="sm" variant="primary" disabled={!sucio} onClick={guardar} title="Guardar (⌘S)">
          Guardar
        </Button>
      </div>
    </header>
  );
};
