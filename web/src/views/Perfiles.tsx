import { Alert, Card, EmptyState, PageHeader } from "../components/ui";
import { MuestraMarca } from "../components/perfil/MuestraMarca";
import { PerfilForm } from "../components/perfil/PerfilForm";
import { usePerfiles } from "../hooks/usePerfiles";

/** #/perfiles: lista de perfiles de marca · #/perfiles/<id>: editarlo · #/perfiles/nuevo: crear uno. */
export const Perfiles = ({ id }: { id?: string }) => {
  const { perfiles, error, recargar } = usePerfiles();

  if (id) {
    const actual = id === "nuevo" ? null : perfiles?.find((p) => p.id === id);
    if (id !== "nuevo" && perfiles && !actual) return <Alert tone="danger">No existe el perfil «{id}».</Alert>;
    if (id !== "nuevo" && !actual) return <p className="text-sm text-text-muted">Cargando…</p>;
    return (
      <PerfilForm
        key={id}
        inicial={actual ?? null}
        onGuardado={(p) => {
          recargar();
          window.location.hash = `#/perfiles/${p.id}`;
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perfiles de marca"
        description="Un perfil dice de qué trata el contenido, para quién es, cómo habla y cómo se ve. Cada reel usa uno."
        actions={
          <a href="#/perfiles/nuevo" className="boton-primario inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover">
            Crear perfil
          </a>
        }
      />
      {error && <Alert tone="danger">{error}</Alert>}
      {perfiles && perfiles.length === 0 && <EmptyState title="Aún no hay perfiles">Crea el primero con «Crear perfil».</EmptyState>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {perfiles?.map((p) => (
          <a key={p.id} href={`#/perfiles/${p.id}`} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-accent">
            <Card className="h-full transition group-hover:border-accent/50 group-hover:shadow-md">
              <div className="flex gap-4">
                <MuestraMarca perfil={p} pequena />
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold text-text group-hover:text-accent">{p.nombre || p.id}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-text-muted">{p.tema}</p>
                  <p className="mt-2 text-xs text-text-muted">
                    {p.contenido === "promocional" ? "Promocional" : "Orgánico, sin venta"} · {p.idioma}
                  </p>
                </div>
              </div>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
};
