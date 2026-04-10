import { useEffect, useRef } from "react";

/** Registro de salida de una etapa, con scroll automático al final. */
export const LogPanel = ({ lineas }: { lineas: string[] }) => {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lineas]);
  if (lineas.length === 0) return null;
  return (
    <pre ref={ref} className="mt-4 max-h-64 overflow-auto rounded-lg bg-ink p-3 text-xs leading-relaxed text-cream/80">
      {lineas.join("\n")}
    </pre>
  );
};
