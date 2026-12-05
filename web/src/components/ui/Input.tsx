import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

// Estilo común de los controles: borde, foco en acento y marca de error.
const CONTROL =
  "w-full rounded-lg border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted transition focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/20 disabled:opacity-50";
const normal = "border-border";
const invalido = "border-danger focus:border-danger focus:ring-danger/20";

type Marca = { invalid?: boolean };

export const Input = ({ invalid, className = "", ...p }: InputHTMLAttributes<HTMLInputElement> & Marca) => (
  <input {...p} aria-invalid={invalid || undefined} className={`${CONTROL} ${invalid ? invalido : normal} ${className}`} />
);

export const Select = ({ invalid, className = "", ...p }: SelectHTMLAttributes<HTMLSelectElement> & Marca) => (
  <select {...p} aria-invalid={invalid || undefined} className={`${CONTROL} ${invalid ? invalido : normal} ${className}`} />
);

export const Textarea = ({ invalid, className = "", ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & Marca) => (
  <textarea {...p} aria-invalid={invalid || undefined} className={`${CONTROL} ${invalid ? invalido : normal} ${className}`} />
);
