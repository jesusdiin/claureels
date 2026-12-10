import type { ReelJson } from "../../../../src/template/reelSpec";
import { DisenoForm } from "../../components/DisenoForm";
import { Alert, Field, Select } from "../../components/ui";
import { ESCENA_NAMES } from "../../screens";
import { useEditor } from "../contexto";
import { usePerfiles } from "../../hooks/usePerfiles";
import { PERFIL_PREDETERMINADO } from "../../../../src/template/perfil";
import { Seccion } from "../Inspector";

/** Panel Diseño: fondo, cierre, tiempos, etiquetas, dato y música. Los cambios se ven al momento en el preview. */
export const PanelDiseno = () => {
  const { json, setJson, cues, perfil } = useEditor();
  const { perfiles } = usePerfiles();
  const sinDato = json.recording.kind === "card" && json.stat.value === "0";
  // la barra del café (y su maqueta del POS) es solo de los perfiles con ese catálogo
  const fondos = ESCENA_NAMES.filter((o) => o.valor !== "cafe" || perfil.catalogoCafe || json.escena === "cafe");
  return (
    <div>
      <Seccion titulo="Perfil de marca" aside={<a href="#/perfiles" className="text-xs text-accent hover:underline">Editar perfiles</a>}>
        <Select value={json.perfil ?? PERFIL_PREDETERMINADO} onChange={(e) => setJson({ ...json, perfil: e.target.value })} aria-label="Perfil de marca del reel">
          {(perfiles ?? [{ id: json.perfil ?? PERFIL_PREDETERMINADO, nombre: perfil.nombre ?? "" }]).map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre || p.id}
            </option>
          ))}
        </Select>
        <p className="mt-1.5 text-xs text-text-muted">Define el tema, el tono y los colores. Lo que generes después usa este perfil.</p>
      </Seccion>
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
            {fondos.map((o) => (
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
