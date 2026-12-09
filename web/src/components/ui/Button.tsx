import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTES: Record<ButtonVariant, string> = {
  primary: "boton-primario bg-accent text-white shadow-sm hover:bg-accent-hover",
  secondary: "border border-border bg-surface text-text hover:bg-surface-alt",
  ghost: "text-text-muted hover:bg-surface-alt hover:text-text",
  danger: "text-danger hover:bg-danger/10",
};

const TAMANOS: Record<ButtonSize, string> = {
  sm: "px-2.5 py-1 text-xs",
  md: "px-3.5 py-2 text-sm",
};

/** Botón con variantes (primary, secondary, ghost, danger), tamaños y estado de carga. */
export const Button = ({
  variant = "secondary",
  size = "md",
  loading = false,
  className = "",
  disabled,
  children,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean }) => (
  <button
    {...p}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={`${BASE} ${VARIANTES[variant]} ${TAMANOS[size]} ${className}`}
  >
    {loading && <Spinner className="h-3.5 w-3.5" />}
    {children}
  </button>
);
