import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "success" | "warning" | "info";

const TONOS: Record<BadgeTone, string> = {
  neutral: "bg-surface-alt text-text-muted",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  info: "bg-accent-soft text-accent",
};

/** Etiqueta pequeña de estado. */
export const Badge = ({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) => (
  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONOS[tone]}`}>{children}</span>
);
