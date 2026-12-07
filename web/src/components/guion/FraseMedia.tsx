import { urlPublic } from "../../api";
import { Button } from "../ui";

/** Miniatura vertical (9:16) de la ilustración de una frase y sus acciones de imagen y movimiento. */
export const FraseMedia = ({
  n,
  slug,
  svg,
  version,
  imagen,
  movimiento,
  bloqueo,
  ocupado,
  conTexto,
  onIlustrar,
  onMover,
}: {
  n: number;
  slug: string;
  svg?: string;
  version: number;
  imagen: boolean;
  movimiento: boolean;
  /** motivo por el que no se puede generar (p. ej., cambios sin guardar) */
  bloqueo?: string;
  ocupado: boolean;
  conTexto: boolean;
  onIlustrar?: (n: number) => void;
  onMover?: (n: number) => void;
}) => (
  <div className="flex w-36 shrink-0 flex-col gap-1.5">
    <div className="relative aspect-[9/16] overflow-hidden rounded-lg border border-border bg-surface-alt">
      {imagen ? (
        <img
          src={`${urlPublic(`${slug}/escenas/${svg ?? String(n).padStart(2, "0")}.svg`)}?v=${version}`}
          alt={`Ilustración de la frase ${n}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-[11px] leading-snug text-text-muted">Sin imagen</span>
      )}
      {movimiento && (
        <span className="absolute bottom-1 left-1 rounded bg-success px-1.5 py-0.5 text-[10px] font-medium text-white">En movimiento</span>
      )}
    </div>
    {onIlustrar && (
      <Button size="sm" disabled={ocupado || !!bloqueo || !conTexto} title={bloqueo ?? (!conTexto ? "Escribe el texto de la frase primero" : undefined)} onClick={() => onIlustrar(n)}>
        {imagen ? "Regenerar imagen" : "Generar imagen"}
      </Button>
    )}
    {onMover && (
      <Button size="sm" variant="ghost" disabled={ocupado || !!bloqueo || !imagen} title={bloqueo ?? (!imagen ? "Genera la imagen primero" : undefined)} onClick={() => onMover(n)}>
        {movimiento ? "Regenerar movimiento" : "Generar movimiento"}
      </Button>
    )}
  </div>
);
