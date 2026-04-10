import type { ReactNode } from "react";

export const Card = ({ title, children, aside }: { title?: string; children: ReactNode; aside?: ReactNode }) => (
  <section className="rounded-2xl border border-white/10 bg-wall/60 p-5">
    {(title || aside) && (
      <header className="mb-4 flex items-center justify-between gap-3">
        {title && <h2 className="text-sm font-semibold uppercase tracking-wider text-caramel">{title}</h2>}
        {aside}
      </header>
    )}
    {children}
  </section>
);

export const Btn = ({
  variant = "ghost",
  className = "",
  ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) => {
  const base = "rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";
  const v = {
    primary: "bg-caramel text-ink hover:brightness-110",
    ghost: "border border-white/15 text-cream hover:bg-white/5",
    danger: "text-red-300 hover:bg-red-500/10",
  }[variant];
  return <button className={`${base} ${v} ${className}`} {...p} />;
};

export const Input = (p: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...p}
    className={`w-full rounded-md border border-white/10 bg-ink/70 px-2.5 py-1.5 text-sm text-cream placeholder:text-muted focus:border-caramel focus:outline-none ${p.className ?? ""}`}
  />
);

export const Select = (p: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...p}
    className={`w-full rounded-md border border-white/10 bg-ink/70 px-2.5 py-1.5 text-sm text-cream focus:border-caramel focus:outline-none ${p.className ?? ""}`}
  />
);

export const Field = ({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) => (
  <label className={`block text-xs text-muted ${className}`}>
    <span className="mb-1 block">{label}</span>
    {children}
  </label>
);

export const Badge = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-xs ${ok ? "bg-emerald-500/15 text-emerald-300" : "bg-white/5 text-muted"}`}
  >
    {ok ? "✓ " : "· "}
    {children}
  </span>
);
