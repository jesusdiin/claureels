export type Paso = "idea" | "guion" | "diseno" | "audio" | "render";
export type Estado = { tono: "ok" | "pendiente" | "aviso"; texto: string };

export const PASOS: { id: Paso; titulo: string }[] = [
  { id: "idea", titulo: "Idea" },
  { id: "guion", titulo: "Guion" },
  { id: "diseno", titulo: "Diseño" },
  { id: "audio", titulo: "Audio" },
  { id: "render", titulo: "Render" },
];

const PUNTO = { ok: "bg-success", pendiente: "bg-text-muted/40", aviso: "bg-warning" } as const;

/** Indicador de etapas: cada paso muestra su estado y permite saltar a él. */
export const Stepper = ({
  actual,
  estados,
  onIr,
}: {
  actual: Paso;
  estados: Record<Paso, Estado>;
  onIr: (p: Paso) => void;
}) => (
  <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
    {PASOS.map((p, i) => {
      const activo = p.id === actual;
      const e = estados[p.id];
      return (
        <li key={p.id}>
          <button
            onClick={() => onIr(p.id)}
            aria-current={activo ? "step" : undefined}
            className={`w-full rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-accent ${
              activo
                ? "border-accent bg-accent-soft"
                : "border-border bg-surface hover:border-accent/40 hover:bg-surface-alt"
            }`}
          >
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span className={`inline-block h-2 w-2 rounded-full ${PUNTO[e.tono]}`} />
              Paso {i + 1}
            </div>
            <div className={`mt-0.5 font-semibold ${activo ? "text-accent" : "text-text"}`}>{p.titulo}</div>
            <div className="mt-0.5 truncate text-[11px] text-text-muted">{e.texto}</div>
          </button>
        </li>
      );
    })}
  </ol>
);
