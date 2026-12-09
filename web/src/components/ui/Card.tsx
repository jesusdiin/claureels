import type { ReactNode } from "react";

/** Tarjeta de contenido. Con `title` muestra una cabecera; `aside` va a la derecha de ella. */
export const Card = ({
  title,
  aside,
  children,
  className = "",
}: {
  title?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={`tarjeta rounded-xl border border-border bg-surface p-5 shadow-sm ${className}`}>
    {(title || aside) && (
      <header className="mb-4 flex items-center justify-between gap-3">
        {title && <h2 className="text-sm font-semibold text-text">{title}</h2>}
        {aside}
      </header>
    )}
    {children}
  </section>
);
