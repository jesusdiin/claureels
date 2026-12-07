import { Button, Textarea } from "../ui";

const MIN_PALABRAS = 25; // igual que MIN_PALABRAS_ESCENA en pipeline/validators/escena.mjs
const contar = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

/**
 * "Qué se ve": la descripción de la escena que guía al ilustrador. Se edita a mano o se pide a Claude.
 * Sin `onChange`, la frase no tiene motivo propio y hay que elegir uno antes de describirla.
 */
export const EscenaCampo = ({
  n,
  valor,
  onChange,
  onDescribir,
  bloqueo,
  ocupado,
}: {
  n: number;
  valor: string;
  onChange?: (v: string) => void;
  onDescribir?: () => void;
  bloqueo?: string;
  ocupado: boolean;
}) => {
  const palabras = contar(valor);
  const corta = palabras > 0 && palabras < MIN_PALABRAS;
  return (
    <div className="pt-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-text">Qué se ve</span>
        {onDescribir && (
          <Button size="sm" variant="ghost" disabled={ocupado || !!bloqueo} title={bloqueo} onClick={onDescribir}>
            {valor.trim() ? "Redescribir con Claude" : "Describir con Claude"}
          </Button>
        )}
      </div>
      {onChange ? (
        <>
          <Textarea
            rows={4}
            value={valor}
            placeholder="Protagonista y qué hace, lo que hay alrededor, la luz y el momento, y el encuadre."
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Qué se ve en la frase ${n}`}
            className="resize-y text-sm leading-relaxed"
          />
          <p className={`mt-1 text-xs tabular-nums ${corta ? "text-warning" : "text-text-muted"}`}>
            {palabras === 0
              ? "Sin descripción: el ilustrador solo verá el texto de la frase."
              : corta
                ? `${palabras} palabras: describe también el entorno, la luz y el encuadre.`
                : `${palabras} palabras`}
          </p>
        </>
      ) : (
        <p className="text-xs text-text-muted">Elige un motivo visual para esta frase y podrás describir su escena.</p>
      )}
    </div>
  );
};
