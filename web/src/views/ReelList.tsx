import { useEffect, useState } from "react";
import { api, type Resumen } from "../api";
import { Badge, Button, Card, Input } from "../components/ui";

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Reels</h1>
          <p className="text-sm text-muted">Cada Reel es una carpeta en reels/. Edita aquí y el preview se actualiza al instante.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="nuevo-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            className="w-44"
            onKeyDown={(e) => e.key === "Enter" && slug && crear()}
          />
          <Button variant="primary" disabled={!slug} onClick={crear}>
            Crear Reel
          </Button>
        </div>
      </div>

      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
      {!reels && !error && <p className="text-muted">Cargando…</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reels?.map((r) => (
          <a key={r.slug} href={`#/reel/${r.slug}`} className="group block">
            <Card>
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold group-hover:text-caramel">{r.slug}</h3>
                <span className="text-sm text-muted">{r.durationSec ? `${r.durationSec.toFixed(1)} s` : "auto"}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{r.frases} frases en el guion</p>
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
