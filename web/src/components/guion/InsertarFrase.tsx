/** Separador entre frases: una línea discreta que muestra "Insertar frase aquí" al pasar o enfocar. */
/** `siempre`: visible sin pasar el mouse (el de "agregar al final"). */
export const InsertarFrase = ({ onClick, etiqueta = "Insertar frase aquí", siempre = false }: { onClick: () => void; etiqueta?: string; siempre?: boolean }) => (
  <div className="group relative flex h-6 items-center justify-center">
    <span className="absolute inset-x-8 top-1/2 border-t border-dashed border-transparent transition-colors group-hover:border-border group-focus-within:border-border" />
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-full bg-surface px-3 py-0.5 text-xs text-text-muted transition ${siempre ? "" : "opacity-0"} group-hover:opacity-100 [@media(hover:none)]:opacity-100 hover:text-accent focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-accent`}
    >
      + {etiqueta}
    </button>
  </div>
);
