import type { ReactNode } from "react";

/** Estado vacío de una lista: mensaje, texto de ayuda y una acción opcional. */
export const EmptyState = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-12 text-center">
    <p className="font-medium text-text">{title}</p>
    {children && <p className="mt-1 max-w-sm text-sm text-text-muted">{children}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
