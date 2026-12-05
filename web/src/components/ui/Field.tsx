import type { ReactNode } from "react";

/** Etiqueta de un campo, con texto de ayuda o error debajo. Envuelve al control. */
export const Field = ({
  label,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) => (
  <label className={`block text-xs text-text-muted ${className}`}>
    <span className="mb-1 block font-medium text-text">{label}</span>
    {children}
    {error ? (
      <span className="mt-1 block text-danger">{error}</span>
    ) : hint ? (
      <span className="mt-1 block">{hint}</span>
    ) : null}
  </label>
);
