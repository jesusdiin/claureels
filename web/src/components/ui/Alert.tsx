import type { ReactNode } from "react";

export type AlertTone = "info" | "warning" | "danger";

const TONOS: Record<AlertTone, string> = {
  info: "border-accent/30 bg-accent-soft text-text",
  warning: "border-warning/30 bg-warning/10 text-text",
  danger: "border-danger/30 bg-danger/10 text-text",
};

/** Aviso en línea. Para errores, avisos de guion o estados que el usuario debe ver. */
export const Alert = ({
  tone = "info",
  title,
  children,
  className = "",
}: {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) => (
  <div role={tone === "danger" ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${TONOS[tone]} ${className}`}>
    {title && <p className="mb-0.5 font-medium">{title}</p>}
    {children}
  </div>
);
