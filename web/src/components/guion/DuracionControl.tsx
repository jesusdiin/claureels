import { useEffect, useState } from "react";
import { DUR_MIN } from "../../lib/tiempos";

/** Duración de una frase en segundos: −/+ de 0.1 s (0.5 s con Shift) o escribiendo el número. */
export const DuracionControl = ({ valor, onChange, etiqueta }: { valor: number; onChange: (v: number) => void; etiqueta: string }) => {
  // texto local mientras se escribe, para no reformatear a media edición ("4." → 4)
  const [texto, setTexto] = useState(valor.toFixed(1));
  useEffect(() => setTexto(valor.toFixed(1)), [valor]);

  const confirmar = () => {
    const n = Number(texto.replace(",", "."));
    if (Number.isFinite(n) && n > 0) onChange(n);
    else setTexto(valor.toFixed(1));
  };
  const paso = (signo: number) => (e: React.MouseEvent) => onChange(Math.max(DUR_MIN, valor + signo * (e.shiftKey ? 0.5 : 0.1)));
  const boton =
    "flex h-9 w-9 items-center justify-center text-base text-text-muted transition hover:bg-surface-alt hover:text-text focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40";

  return (
    <div className="inline-flex items-stretch overflow-hidden rounded-lg border border-border bg-surface focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/20">
      <button type="button" className={boton} onClick={paso(-1)} disabled={valor <= DUR_MIN} aria-label={`Acortar ${etiqueta}`} title="−0.1 s (Shift: −0.5 s)">
        −
      </button>
      <label className="flex items-center border-x border-border px-2">
        <input
          inputMode="decimal"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => {
            if (e.key === "Enter") confirmar();
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              onChange(Math.max(DUR_MIN, valor + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 0.5 : 0.1)));
            }
          }}
          aria-label={`Duración de ${etiqueta} en segundos`}
          className="w-11 bg-transparent text-right text-sm font-medium tabular-nums text-text focus:outline-none"
        />
        <span className="pl-1 text-xs text-text-muted">s</span>
      </label>
      <button type="button" className={boton} onClick={paso(1)} aria-label={`Alargar ${etiqueta}`} title="+0.1 s (Shift: +0.5 s)">
        +
      </button>
    </div>
  );
};
