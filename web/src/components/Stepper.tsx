export type Paso = "idea" | "guion" | "diseno" | "audio" | "render";
export type Estado = { tono: "ok" | "pendiente" | "aviso"; texto: string };

export const PASOS: { id: Paso; titulo: string }[] = [
  { id: "idea", titulo: "Idea" },
  { id: "guion", titulo: "Guion" },
  { id: "diseno", titulo: "Diseño" },
  { id: "audio", titulo: "Audio" },
  { id: "render", titulo: "Render" },
];

const color = { ok: "bg-emerald-400", pendiente: "bg-white/25", aviso: "bg-amber-400" } as const;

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
  <ol className="grid grid-cols-5 gap-2">
    {PASOS.map((p, i) => {
      const activo = p.id === actual;
      const e = estados[p.id];
      return (
        <li key={p.id}>
          <button
            onClick={() => onIr(p.id)}
            className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
              activo ? "border-caramel bg-caramel/10" : "border-white/10 hover:border-white/25"
            }`}
          >
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className={`inline-block h-2 w-2 rounded-full ${color[e.tono]}`} />
              Paso {i + 1}
            </div>
            <div className={`mt-0.5 font-semibold ${activo ? "text-caramel" : ""}`}>{p.titulo}</div>
            <div className="mt-0.5 truncate text-[11px] text-muted">{e.texto}</div>
          </button>
        </li>
      );
    })}
  </ol>
);
