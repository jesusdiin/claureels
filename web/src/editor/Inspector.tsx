import { urlPublic } from "../api";
import { Button, Select, Textarea } from "../components/ui";
import { DuracionControl } from "../components/guion/DuracionControl";
import { EscenaCampo } from "../components/guion/EscenaCampo";
import { MOTIVO_NAMES } from "../screens";
import { cambiarDuracion, cambiarInicio, cambiarTexto, encimadas as calcularEncimadas, insertar, palabrasPorSegundo, quitar } from "../lib/tiempos";
import { useEditor } from "./contexto";

const PPS_MAX = 3;

/** Encabezado de una sección del inspector o de un panel. */
export const Seccion = ({ titulo, aside, children }: { titulo: string; aside?: React.ReactNode; children: React.ReactNode }) => (
  <section className="border-b border-border px-4 py-3.5">
    <header className="mb-2.5 flex items-center justify-between gap-2">
      <h3 className="text-[13px] font-medium text-text">{titulo}</h3>
      {aside}
    </header>
    {children}
  </section>
);

/** Inspector: todo lo editable de la frase seleccionada. Sin selección, el resumen del reel. */
export const Inspector = () => {
  const ed = useEditor();
  const { seleccion: i, cues, motivos, editarFrases, setCues, enCadena, slug, detalle, version, generar, bloqueo, seleccionar, perfil } = ed;
  if (i === null || !cues[i]) return <Resumen />;

  const c = cues[i];
  const n = i + 1;
  const motivo = motivos.find((m) => m.cue === n);
  const encimada = calcularEncimadas(cues).has(i);
  const pps = palabrasPorSegundo(c);
  const imagen = !!detalle.ilustraciones[i];
  const movimiento = !!detalle.movimientos[i];
  const conTexto = !!c.text.trim();

  const fijarMotivo = (valor: string) => {
    const resto = motivos.filter((m) => m.cue !== n);
    // conserva objeto, widget y escena si solo cambia el motivo
    editarFrases(cues, valor ? [...resto, { ...motivo, cue: n, motivo: valor }].sort((a, b) => a.cue - b.cue) : resto);
  };
  const fijarEscena = (descripcion: string) => editarFrases(cues, motivos.map((m) => (m.cue === n ? { ...m, descripcion } : m)));

  return (
    <div>
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5">
        <div>
          <h2 className="text-sm font-semibold">Frase {n}</h2>
          <p className={`text-xs tabular-nums ${encimada ? "text-danger" : "text-text-muted"}`}>
            {c.start.toFixed(1)}–{c.end.toFixed(1)} s{encimada ? ` · empieza antes de que termine la ${i}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-0.5">
          <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => seleccionar(i - 1, true)} aria-label="Frase anterior" title="Frase anterior (↑)">
            ↑
          </Button>
          <Button size="sm" variant="ghost" disabled={i === cues.length - 1} onClick={() => seleccionar(i + 1, true)} aria-label="Frase siguiente" title="Frase siguiente (↓)">
            ↓
          </Button>
          <Button size="sm" variant="ghost" onClick={() => seleccionar(null)} aria-label="Cerrar el inspector de la frase" title="Cerrar (Esc)">
            ✕
          </Button>
        </div>
      </header>

      <Seccion titulo="Texto">
        <Textarea
          rows={3}
          value={c.text}
          placeholder="Lo que dice la voz en esta frase"
          onChange={(e) => setCues(cambiarTexto(cues, i, e.target.value))}
          aria-label={`Texto de la frase ${n}`}
          className="resize-y leading-snug"
        />
        {conTexto && (
          <p className={`mt-1 text-xs tabular-nums ${pps > PPS_MAX ? "text-danger" : "text-text-muted"}`}>
            {pps.toFixed(1)} palabras por segundo{pps > PPS_MAX ? ": muy rápido para la voz; alarga la frase o recorta el texto" : ""}
          </p>
        )}
      </Seccion>

      <Seccion titulo="Tiempo">
        <div className="flex items-end gap-3">
          <label className="text-xs text-text-muted">
            <span className="mb-1 block">Inicio</span>
            <input
              key={c.start}
              type="number"
              step="0.1"
              min={0}
              defaultValue={c.start}
              onBlur={(e) => Number(e.target.value) !== c.start && setCues(cambiarInicio(cues, i, Number(e.target.value), enCadena))}
              onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              aria-label={`Inicio de la frase ${n} en segundos`}
              className="h-9 w-20 rounded-lg border border-border bg-surface-alt px-2 text-sm tabular-nums text-text focus:border-accent focus:outline-none"
            />
          </label>
          <div className="text-xs text-text-muted">
            <span className="mb-1 block">Duración</span>
            <DuracionControl valor={c.end - c.start} onChange={(v) => setCues(cambiarDuracion(cues, i, v, enCadena))} etiqueta={`la frase ${n}`} />
          </div>
        </div>
        <p className="mt-2 text-xs text-text-muted">{enCadena ? "Las frases siguientes se recorren con este cambio." : "Solo cambia esta frase."}</p>
      </Seccion>

      <Seccion titulo="Imagen">
        <div className="flex gap-3">
          <div className="relative aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-md border border-border bg-surface-alt">
            {imagen ? (
              <img
                src={`${urlPublic(`${slug}/escenas/${detalle.svgs[i] ?? String(n).padStart(2, "0")}.svg`)}?v=${version}`}
                alt={`Ilustración de la frase ${n}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center p-2 text-center text-[11px] text-text-muted">Sin imagen</span>
            )}
          </div>
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <p className="text-xs text-text-muted">{imagen ? (movimiento ? "Con imagen y movimiento." : "Con imagen, todavía sin movimiento.") : "Todavía no tiene imagen."}</p>
            <Button size="sm" disabled={!!bloqueo || !conTexto} title={bloqueo ?? (!conTexto ? "Escribe el texto de la frase primero" : undefined)} onClick={() => generar("ilustrar", n)}>
              {imagen ? "Regenerar imagen" : "Generar imagen"}
            </Button>
            <Button size="sm" variant="ghost" disabled={!!bloqueo || !imagen} title={bloqueo ?? (!imagen ? "Genera la imagen primero" : undefined)} onClick={() => generar("mover", n)}>
              {movimiento ? "Regenerar movimiento" : "Generar movimiento"}
            </Button>
          </div>
        </div>
      </Seccion>

      <Seccion titulo="Escena">
        {/* el motivo (escena del catálogo del café) solo aplica a los perfiles que lo usan */}
        {perfil.catalogoCafe && (
        <label className="block text-xs text-text-muted">
          <span className="mb-1 block">Motivo visual</span>
          <Select value={motivo?.motivo ?? ""} onChange={(e) => fijarMotivo(e.target.value)} aria-label={`Motivo de la frase ${n}`}>
            <option value="">Igual que la frase anterior</option>
            {MOTIVO_NAMES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </label>
        )}
        <EscenaCampo
          n={n}
          valor={motivo?.descripcion ?? ""}
          onChange={motivo ? fijarEscena : undefined}
          onDescribir={() => generar("describir", n)}
          bloqueo={bloqueo}
          ocupado={false}
        />
      </Seccion>

      <div className="flex flex-wrap gap-2 px-4 py-3.5">
        <Button size="sm" onClick={() => editarFrasesYSeleccionar(ed, insertar({ cues, motivos }, i - 1, enCadena), i)}>
          Insertar antes
        </Button>
        <Button size="sm" onClick={() => editarFrasesYSeleccionar(ed, insertar({ cues, motivos }, i, enCadena), i + 1)}>
          Insertar después
        </Button>
        <Button size="sm" variant="danger" className="ml-auto" onClick={() => editarFrasesYSeleccionar(ed, quitar({ cues, motivos }, i, enCadena), Math.min(i, cues.length - 2))}>
          Quitar frase
        </Button>
      </div>
    </div>
  );
};

const editarFrasesYSeleccionar = (ed: ReturnType<typeof useEditor>, r: { cues: ReturnType<typeof useEditor>["cues"]; motivos: ReturnType<typeof useEditor>["motivos"] }, sel: number) => {
  ed.editarFrases(r.cues, r.motivos);
  ed.seleccionar(r.cues.length ? Math.max(0, sel) : null);
};

/** Sin frase seleccionada: cómo va el reel y qué falta para renderizarlo. */
const Resumen = () => {
  const { cues, total, detalle, ir } = useEditor();
  const problemas = detalle.problemas ?? [];
  const conImagen = detalle.ilustraciones.filter(Boolean).length;
  const conMovimiento = detalle.movimientos.filter(Boolean).length;
  const voz = { none: "Sin generar", ok: "Al día", stale: "No coincide con el guion", unknown: "Sin registro" }[detalle.vozEstado];
  const filas: [string, string][] = [
    ["Duración", `${total.toFixed(1)} s`],
    ["Frases", String(cues.length)],
    ["Con imagen", `${conImagen} de ${cues.length}`],
    ["Con movimiento", `${conMovimiento} de ${cues.length}`],
    ["Voz", voz],
    ["Video final", detalle.tieneRender ? "Generado" : "Sin generar"],
  ];
  return (
    <div>
      <Seccion titulo="Reel">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
          {filas.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-text-muted">{k}</dt>
              <dd className="text-right tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </Seccion>
      {problemas.length > 0 && (
        <Seccion titulo="Para poder renderizar">
          <ul className="list-disc space-y-1 pl-4 text-xs text-danger">
            {problemas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <button type="button" className="mt-2 text-xs text-accent hover:underline" onClick={() => ir("idea")}>
            Escribir un guion nuevo desde la idea
          </button>
        </Seccion>
      )}
      <p className="px-4 py-4 text-xs leading-relaxed text-text-muted">
        Selecciona una frase en la línea de tiempo para editar su texto, su tiempo, su imagen y su escena.
      </p>
    </div>
  );
};
