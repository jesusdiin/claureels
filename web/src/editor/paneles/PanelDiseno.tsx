import type { ReelJson } from "../../../../src/template/reelSpec";
import { DisenoForm } from "../../components/DisenoForm";
import { Alert, Field, Select } from "../../components/ui";
import { ESCENA_NAMES } from "../../screens";
import { useEditor } from "../contexto";
import { Seccion } from "../Inspector";

/** Panel Diseño: fondo, cierre, tiempos, etiquetas, dato y música. Los cambios se ven al momento en el preview. */
export const PanelDiseno = () => {
  const { json, setJson, cues } = useEditor();
  const sinDato = json.recording.kind === "card" && json.stat.value === "0";
  return (
    <div>
      {sinDato && (
        <div className="px-4 pt-3.5">
          <Alert tone="warning" className="text-xs">
            El dato grande todavía es el de ejemplo (0). Escribe el número y su descripción en «Dato grande y cierre».
          </Alert>
        </div>
      )}
      <Seccion titulo="Fondo y cierre">
        <Field label="Fondo">
          <Select value={json.escena ?? "cafe"} onChange={(e) => setJson({ ...json, escena: e.target.value as ReelJson["escena"] })}>
            {ESCENA_NAMES.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.texto}
              </option>
            ))}
          </Select>
        </Field>
        <label className="mt-3 flex items-center gap-2.5 text-[13px]">
          <input type="checkbox" checked={!!json.endCard.logo} onChange={(e) => setJson({ ...json, endCard: { ...json.endCard, logo: e.target.checked } })} />
          Mostrar el logotipo al final
        </label>
      </Seccion>
      <div className="space-y-3 p-3">
        <DisenoForm json={json} frases={cues.length} onChange={setJson} />
      </div>
    </div>
  );
};
