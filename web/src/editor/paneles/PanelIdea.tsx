import { useState } from "react";
import type { ReelJson } from "../../../../src/template/reelSpec";
import { parseSrt } from "../../../../src/template/srt";
import { api, type Propuesta } from "../../api";
import { Alert, Button, Textarea } from "../../components/ui";
import { useEditor } from "../contexto";
import { Seccion } from "../Inspector";

/**
 * Panel Idea: la idea en un solo texto y la propuesta de guion de Claude (8–24 frases, 30–90 s).
 * Nada entra al editor hasta pulsar "Usar este guion".
 */
export const PanelIdea = () => {
  const { slug, json, setJson, cues, setCues, ir, seleccionar } = useEditor();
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
      setPropuesta(await api.propuesta(slug, idea, json.perfil));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  };
  const usar = (p: Propuesta) => {
    setCues(parseSrt(p.srt));
    // la propuesta trae el perfil con que se escribió; se conserva el del borrador
    setJson({ ...json, ...(p.json as Partial<ReelJson>), perfil: json.perfil, idea, hookLabel: undefined });
    seleccionar(null);
    setUsada(true);
  };

  return (
    <div>
      <Seccion titulo="Idea del video">
        <Textarea
          value={idea}
          onChange={(e) => setJson({ ...json, idea: e.target.value })}
          rows={9}
          placeholder="El gancho, el dato, lo que se debe ver y el cierre, como te salga."
          aria-label="Idea del video"
          className="leading-relaxed"
        />
        <p className="mt-1.5 text-xs text-text-muted">Claude la ordena en gancho, dato, visual y cierre, y escribe el guion.</p>
        <Button size="sm" variant="primary" className="mt-3 w-full" disabled={!idea.trim()} loading={cargando} onClick={generar}>
          {cargando ? "Escribiendo el guion… (cerca de un minuto)" : propuesta ? "Pedir otra propuesta" : "Escribir el guion con Claude"}
        </Button>
        {error && (
          <Alert tone="danger" className="mt-3 whitespace-pre-wrap">
            {error}
          </Alert>
        )}
      </Seccion>

      {propuesta && (
        <Seccion titulo={propuesta.titulo || "Propuesta"}>
          {propuesta.avisos?.length > 0 && (
            <Alert tone="warning" title="Avisos (no bloquean):" className="mb-3 text-xs">
              <ul className="list-disc space-y-1 pl-4">
                {propuesta.avisos.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Alert>
          )}
          {!propuesta.ok && (
            <ul className="mb-3 list-disc space-y-1 pl-4 text-xs text-danger">
              {propuesta.errores.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          {propuesta.frases.length > 0 && (
            <ol className="space-y-1">
              {propuesta.frases.map((f, i) => (
                <li key={i} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2 rounded-md bg-surface-alt px-2.5 py-2 text-[13px] leading-snug">
                  <span className="text-xs tabular-nums text-text-muted">{i + 1}</span>
                  <span>
                    {f.texto}
                    <span className="mt-0.5 block text-[11px] text-text-muted">
                      {f.motivo} · {f.segundos.toFixed(1)} s
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {!propuesta.ok && propuesta.frases.length === 0 && (
            <pre className="max-h-60 overflow-auto rounded-md bg-surface-alt p-2.5 text-xs whitespace-pre-wrap">{propuesta.srt}</pre>
          )}
          <div className="mt-3 space-y-2">
            <Button size="sm" variant="primary" className="w-full" disabled={!propuesta.ok || !propuesta.json} onClick={() => usar(propuesta)}>
              Usar este guion
            </Button>
            {usada && (
              <p className="text-xs text-success">
                Cargado en el editor. Revísalo en{" "}
                <button type="button" className="underline" onClick={() => ir("guion")}>
                  Guion
                </button>{" "}
                y guarda los cambios.
              </p>
            )}
            {cues.length > 0 && !usada && <p className="text-xs text-warning">Reemplaza las {cues.length} frases actuales hasta que descartes o guardes.</p>}
          </div>
        </Seccion>
      )}
    </div>
  );
};
