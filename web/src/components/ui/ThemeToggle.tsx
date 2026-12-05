import type { Preferencia } from "../../hooks/useTheme";

const OPCIONES: { valor: Preferencia; etiqueta: string }[] = [
  { valor: "system", etiqueta: "Sistema" },
  { valor: "light", etiqueta: "Claro" },
  { valor: "dark", etiqueta: "Oscuro" },
];

/** Selector de tema en tres opciones: sistema, claro, oscuro. */
export const ThemeToggle = ({ valor, onChange }: { valor: Preferencia; onChange: (p: Preferencia) => void }) => (
  <div role="radiogroup" aria-label="Tema" className="inline-flex rounded-lg border border-border bg-surface-alt p-0.5 text-xs">
    {OPCIONES.map((o) => (
      <button
        key={o.valor}
        type="button"
        role="radio"
        aria-checked={valor === o.valor}
        onClick={() => onChange(o.valor)}
        className={`rounded-md px-2.5 py-1 font-medium transition ${
          valor === o.valor ? "bg-surface text-text shadow-sm" : "text-text-muted hover:text-text"
        }`}
      >
        {o.etiqueta}
      </button>
    ))}
  </div>
);
