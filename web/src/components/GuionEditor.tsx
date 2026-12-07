import type { Cue } from "../../../src/template/types";
import type { ReelJson } from "../../../src/template/reelSpec";
import { cambiarDuracion, cambiarInicio, cambiarTexto, encimadas as calcularEncimadas, insertar, quitar } from "../lib/tiempos";
import { Button } from "./ui";
import { FraseFila } from "./guion/FraseFila";
import { FraseMedia } from "./guion/FraseMedia";
import { InsertarFrase } from "./guion/InsertarFrase";
import { EscenaCampo } from "./guion/EscenaCampo";

export type MotivoFrase = NonNullable<ReelJson["motivos"]>[number];

/**
 * Lista de frases del guion. Los cambios de tiempo pasan por lib/tiempos: con `mover`, las frases
 * siguientes se recorren solas. Los motivos siguen a su frase al insertar o quitar.
 */
export const GuionEditor = ({
  cues,
  motivos,
  onChange,
  mover,
  resaltada = null,
  slug,
  ilustraciones = [],
  movimientos = [],
  svgs = [],
  version = 0,
  ocupado = false,
  sucio = false,
  onIlustrar,
  onMover,
  onDescribir,
}: {
  cues: Cue[];
  motivos: MotivoFrase[];
  onChange: (cues: Cue[], motivos: MotivoFrase[]) => void;
  mover: boolean;
  resaltada?: number | null;
  slug?: string;
  ilustraciones?: boolean[];
  movimientos?: boolean[];
  svgs?: string[];
  version?: number;
  ocupado?: boolean;
  sucio?: boolean;
  onIlustrar?: (n: number) => void;
  onMover?: (n: number) => void;
  onDescribir?: (n: number) => void;
}) => {
  const encimadas = calcularEncimadas(cues);
  const soloCues = (c: Cue[]) => onChange(c, motivos);
  const aplicar = (e: { cues: Cue[]; motivos: MotivoFrase[] }) => onChange(e.cues, e.motivos);
  const fijarMotivo = (i: number, motivo: string) => {
    const cue = i + 1;
    const previo = motivos.find((m) => m.cue === cue);
    const resto = motivos.filter((m) => m.cue !== cue);
    // conserva objeto, widget y descripción si solo cambia el motivo
    onChange(cues, motivo ? [...resto, { ...previo, cue, motivo }].sort((a, b) => a.cue - b.cue) : resto);
  };
  const fijarDescripcion = (i: number, descripcion: string) =>
    onChange(cues, motivos.map((m) => (m.cue === i + 1 ? { ...m, descripcion } : m)));
  const bloqueo = sucio ? "Guarda los cambios antes de generar" : undefined;

  if (cues.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center">
        <p className="text-sm text-text">Este guion todavía no tiene frases.</p>
        <p className="mt-1 text-xs text-text-muted">Genera el guion desde la idea, o escribe la primera frase a mano.</p>
        <Button className="mt-4" onClick={() => aplicar(insertar({ cues, motivos }, -1, mover))}>
          Agregar la primera frase
        </Button>
      </div>
    );

  return (
    <div>
      <InsertarFrase etiqueta="Insertar frase al principio" onClick={() => aplicar(insertar({ cues, motivos }, -1, mover))} />
      {cues.map((c, i) => {
        const m = motivos.find((x) => x.cue === i + 1);
        return (
          <div key={i}>
            <FraseFila
              i={i}
              cue={c}
              motivo={m?.motivo ?? ""}
              encimada={encimadas.has(i)}
              resaltada={resaltada === i}
              media={
                slug && (
                  <FraseMedia
                    n={i + 1}
                    slug={slug}
                    svg={svgs[i]}
                    version={version}
                    imagen={!!ilustraciones[i]}
                    movimiento={!!movimientos[i]}
                    bloqueo={bloqueo}
                    ocupado={ocupado}
                    conTexto={!!c.text.trim()}
                    onIlustrar={onIlustrar}
                    onMover={onMover}
                  />
                )
              }
              escena={
                <EscenaCampo
                  n={i + 1}
                  valor={m?.descripcion ?? ""}
                  onChange={m ? (v) => fijarDescripcion(i, v) : undefined}
                  onDescribir={onDescribir && (() => onDescribir(i + 1))}
                  bloqueo={bloqueo ?? (!c.text.trim() ? "Escribe el texto de la frase primero" : undefined)}
                  ocupado={ocupado}
                />
              }
              onTexto={(t) => soloCues(cambiarTexto(cues, i, t))}
              onDuracion={(s) => soloCues(cambiarDuracion(cues, i, s, mover))}
              onInicio={(s) => soloCues(cambiarInicio(cues, i, s, mover))}
              onMotivo={(v) => fijarMotivo(i, v)}
              onQuitar={() => aplicar(quitar({ cues, motivos }, i, mover))}
            />
            <InsertarFrase
              etiqueta={i === cues.length - 1 ? "Agregar frase al final" : "Insertar frase aquí"}
              siempre={i === cues.length - 1}
              onClick={() => aplicar(insertar({ cues, motivos }, i, mover))}
            />
          </div>
        );
      })}
    </div>
  );
};
