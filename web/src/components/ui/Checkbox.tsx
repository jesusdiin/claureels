import type { ReactNode } from "react";

/** Casilla con etiqueta y una línea de ayuda opcional debajo. */
export const Checkbox = ({
  checked,
  onChange,
  label,
  hint,
  className = "",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  hint?: ReactNode;
  className?: string;
}) => (
  <label className={`flex cursor-pointer items-start gap-2.5 text-sm ${className}`}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
    <span>
      <span className="font-medium text-text">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-text-muted">{hint}</span>}
    </span>
  </label>
);
