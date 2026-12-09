import { useEffect, useRef } from "react";

/** Líneas con prefijo "@<n> " vienen de un trabajo en paralelo: van a la columna n. */
const CARRIL = /^@(\d+) (.*)$/;

/** Códigos de color de la terminal (Remotion, npx): no se muestran. */
// eslint-disable-next-line no-control-regex
const ANSI = /\x1b\[[0-9;]*[A-Za-z]/g;

type Columna = { carril: number; lineas: string[] };

const separar = (lineas: string[]) => {
  const generales: string[] = [];
  const columnas = new Map<number, string[]>();
  for (const l of lineas) {
    const m = CARRIL.exec(l);
    if (!m) generales.push(l);
    else {
      const c = Number(m[1]);
      columnas.set(c, [...(columnas.get(c) ?? []), m[2]]);
    }
  }
  const lista: Columna[] = [...columnas.entries()].sort((a, b) => a[0] - b[0]).map(([carril, l]) => ({ carril, lineas: l }));
  return { generales, columnas: lista };
};

/** Frase en curso y estado de una columna, según su última línea. */
type Estado = "trabajando" | "lista" | "falló";

const estadoDe = (lineas: string[]): { frase?: string; estado: Estado } => {
  const ultima = lineas[lineas.length - 1] ?? "";
  const frase = [...lineas].reverse().map((l) => /frases? (\d+(?:–\d+)?)/.exec(l)?.[1]).find(Boolean);
  const estado = ultima.startsWith("✗") ? "falló" : / de \d+$/.test(ultima) || (ultima.startsWith("✓") && !/frase \d+:/.test(ultima)) ? "lista" : "trabajando";
  return { frase, estado };
};

const TONO: Record<Estado, string> = { trabajando: "text-accent", lista: "text-success", falló: "text-danger" };

const Desplazable = ({ lineas, className }: { lineas: string[]; className: string }) => {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lineas]);
  return (
    <pre ref={ref} className={`min-w-0 max-w-full overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-text-muted [overflow-wrap:anywhere] ${className}`}>
      {lineas.join("\n").replace(ANSI, "")}
    </pre>
  );
};

/**
 * Registro de salida de una etapa, con scroll automático al final. Si la etapa corre trabajos en paralelo
 * (líneas "@n …"), muestra una columna por trabajo, con la frase en curso y su estado.
 */
export const LogPanel = ({ lineas }: { lineas: string[] }) => {
  if (lineas.length === 0) return null;
  const { generales, columnas } = separar(lineas);
  if (columnas.length === 0) {
    return <Desplazable lineas={lineas} className="mt-4 max-h-64 rounded-lg border border-border bg-surface-alt p-3" />;
  }
  return (
    <div className="mt-4 space-y-3">
      {generales.length > 0 && <Desplazable lineas={generales} className="max-h-20 rounded-lg border border-border bg-surface-alt px-3 py-2" />}
      <div className="grid gap-3 md:grid-cols-3">
        {columnas.map((c) => {
          const { frase, estado } = estadoDe(c.lineas);
          return (
            <section key={c.carril} className="flex min-w-0 flex-col rounded-lg border border-border bg-surface-alt" aria-label={`Trabajo ${c.carril}`}>
              <header className="flex items-baseline justify-between gap-2 border-b border-border px-3 py-2 text-xs">
                <span className="font-medium text-text">
                  Trabajo {c.carril}
                  {frase && <span className="font-normal text-text-muted"> · frase {frase}</span>}
                </span>
                <span className={TONO[estado]}>{estado}</span>
              </header>
              <Desplazable lineas={c.lineas} className="h-56 px-3 py-2" />
            </section>
          );
        })}
      </div>
    </div>
  );
};
