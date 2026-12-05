import { useState } from "react";
import type { ReelJson } from "../../../src/template/reelSpec";
import { parseSrt } from "../../../src/template/srt";
import { api, type Propuesta } from "../api";
import { Button, Card } from "../components/ui";
import type { PasoProps } from "./types";

/**
 * Paso 1: la idea, en un solo texto. Claude escribe el guion completo a partir de ella (8–10 frases, 30–40 s).
 * Nada se carga al editor hasta que el usuario lo acepta.
 */
export const IdeaStep = ({ slug, json, setJson, cues, setCues, ir }: PasoProps) => {
  const idea = json.idea ?? "";
  const [cargando, setCargando] = useState(false);
  const [propuesta, setPropuesta] = useState<Propuesta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usada, setUsada] = useState(false);

  const generar = async () => {
    setCargando(true);
    setError(null);
    setPropuesta(null);
    setUsada(false);
    try {
      setPropuesta(await api.propuesta(slug, idea));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  };

  const usar = (p: Propuesta) => {
    setCues(parseSrt(p.srt));
    setJson({ ...json, ...(p.json as Partial<ReelJson>), idea, hookLabel: undefined });
    setUsada(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card title="Idea del video">
        <textarea
          value={idea}
          onChange={(e) => setJson({ ...json, idea: e.target.value })}
          rows={12}
          placeholder="Escribe la idea completa: el gancho, el dato, lo que se debe ver y el cierre, como te salga."
          className="w-full rounded-md border border-white/10 bg-ink/70 px-3 py-2 text-sm placeholder:text-muted focus:border-caramel focus:outline-none"
        />
        <p className="mt-2 text-xs text-muted">Claude organiza la idea en gancho, dato, visual y cierre, y escribe el guion a partir de ella.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={!idea.trim() || cargando} onClick={generar}>
            {cargando ? "Generando guion… (puede tardar un minuto)" : propuesta ? "Generar otra propuesta" : "Generar guion con Claude"}
          </Button>
          {cues.length > 0 && <Button onClick={() => ir("guion")}>Ir al guion →</Button>}
        </div>
        {error && <p className="mt-3 whitespace-pre-wrap rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
      </Card>

      <Card title="Propuesta">
        {!propuesta && !cargando && <p className="text-sm text-muted">Aquí aparecerá el guion con su visual por frase para revisarlo.</p>}
        {propuesta && (
          <div className="space-y-4">
            {propuesta.titulo && <p className="font-semibold">{propuesta.titulo}</p>}
            {propuesta.avisos?.length > 0 && (
              <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
                <p className="mb-1 font-medium">Avisos (no bloquean):</p>
                <ul className="list-disc space-y-1 pl-5">
                  {propuesta.avisos.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
            {!propuesta.ok && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-red-200">
                {propuesta.errores.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
            {propuesta.frases.length > 0 && (
              <ol className="space-y-2">
                {propuesta.frases.map((f, i) => (
                  <li key={i} className="grid grid-cols-[1.5rem_1fr_auto] gap-3 rounded-lg border border-white/10 p-2.5 text-sm">
                    <span className="text-xs text-muted">{i + 1}</span>
                    <span>{f.texto}</span>
                    <span className="whitespace-nowrap text-right text-xs text-caramel">
                      {f.motivo} · {f.segundos.toFixed(1)} s
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {!propuesta.ok && propuesta.frases.length === 0 && (
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-ink/80 p-3 text-xs text-cream/90">{propuesta.srt}</pre>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" disabled={!propuesta.ok || !propuesta.json} onClick={() => usar(propuesta)}>
                Usar este guion
              </Button>
              {usada && <span className="text-sm text-emerald-300">✓ Cargado en el editor. Revísalo en Guion y pulsa Guardar cambios.</span>}
            </div>
            {cues.length > 0 && !usada && (
              <p className="text-xs text-amber-200">Reemplazará las {cues.length} frases actuales del editor (hasta que descartes o guardes).</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};
