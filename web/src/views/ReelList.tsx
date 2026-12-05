import { useEffect, useState } from "react";
import { api, type Resumen } from "../api";
import { Alert, Badge, Card, EmptyState, Input, Button, PageHeader } from "../components/ui";

export const ReelList = () => {
  const [reels, setReels] = useState<Resumen[] | null>(null);
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);

  const cargar = () =>
    api
      .listar()
      .then((r) => setReels(r.reels))
      .catch((e) => setError(e.message));

  useEffect(() => {
    cargar();
  }, []);

  const crear = async () => {
    setError(null);
    try {
      const r = await api.crear(slug.trim());
      window.location.hash = `#/reel/${r.slug}`;
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reels"
        description="Cada Reel es una carpeta en reels/. Edita aquí y el preview se actualiza al instante."
        actions={
          <>
            <Input
              placeholder="nuevo-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="w-48"
              onKeyDown={(e) => e.key === "Enter" && slug && crear()}
            />
            <Button variant="primary" disabled={!slug} onClick={crear}>
              Crear Reel
            </Button>
          </>
        }
      />

      {error && <Alert tone="danger">{error}</Alert>}
      {!reels && !error && <p className="text-sm text-text-muted">Cargando…</p>}

      {reels && reels.length === 0 && (
        <EmptyState title="Aún no hay Reels">Escribe un slug arriba y crea el primero. Cada uno se guarda en reels/.</EmptyState>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reels?.map((r) => (
          <a key={r.slug} href={`#/reel/${r.slug}`} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-accent">
            <Card className="h-full transition group-hover:border-accent/50 group-hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <h3 className="truncate text-lg font-semibold text-text group-hover:text-accent">{r.slug}</h3>
                <span className="shrink-0 text-sm text-text-muted">{r.durationSec ? `${r.durationSec.toFixed(1)} s` : "auto"}</span>
              </div>
              <p className="mt-1 text-sm text-text-muted">{r.frases} frases en el guion</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone={r.tieneVoz ? "success" : "neutral"}>Voz</Badge>
                <Badge tone={r.tieneRender ? "success" : "neutral"}>Render</Badge>
              </div>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
};
