import { urlPublic } from "../../api";
import { marcaDe, type Perfil } from "../../../../src/template/perfil";

/**
 * Vista previa de la marca en miniatura 9:16, con los mismos papeles que tienen los colores en el video:
 * fondo detrás de la ilustración, subtítulo con la palabra activa en acento, etiqueta de dato y cierre con logo.
 */
export const MuestraMarca = ({ perfil, pequena = false }: { perfil: Partial<Perfil>; pequena?: boolean }) => {
  const { colores: c, logo } = marcaDe(perfil);
  const escala = pequena ? 0.5 : 1;
  return (
    <div
      aria-hidden="true"
      className="relative shrink-0 overflow-hidden rounded-lg shadow-md ring-1 ring-black/10"
      style={{
        width: 160 * escala,
        height: 284 * escala,
        background: `radial-gradient(ellipse at 50% 38%, ${c.fondo} 0%, ${c.fondoProfundo} 70%)`,
        fontFamily: "Poppins, sans-serif",
        fontSize: 11 * escala,
      }}
    >
      <p className="absolute inset-x-0 text-center font-bold leading-tight" style={{ top: 18 * escala, color: c.textoClaro, padding: `0 ${12 * escala}px` }}>
        Un dato que <span style={{ color: c.acento }}>engancha</span> desde el inicio
      </p>
      <span
        className="absolute left-1/2 -translate-x-1/2 rounded-full font-bold whitespace-nowrap"
        style={{ top: 112 * escala, background: c.tinta, color: c.textoClaro, padding: `${3 * escala}px ${10 * escala}px` }}
      >
        Dato <span style={{ color: c.acento }}>72 %</span>
      </span>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center" style={{ height: 110 * escala, background: c.crema, gap: 6 * escala }}>
        {logo ? (
          <img src={urlPublic(logo)} alt="" style={{ maxWidth: 90 * escala, maxHeight: 34 * escala, objectFit: "contain" }} />
        ) : (
          <span className="font-bold" style={{ color: c.tinta }}>
            {perfil.nombre || "Tu marca"}
          </span>
        )}
        <span className="rounded-full font-bold" style={{ background: c.tinta, color: c.textoClaro, padding: `${3 * escala}px ${12 * escala}px` }}>
          {perfil.cierre?.cta || "Síguenos"}
        </span>
      </div>
    </div>
  );
};
