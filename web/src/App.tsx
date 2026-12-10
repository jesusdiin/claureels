import { useEffect, useState } from "react";
import { ReelList } from "./views/ReelList";
import { Perfiles } from "./views/Perfiles";
import { EditorShell } from "./editor/EditorShell";
import type { Pestana } from "./editor/contexto";
import { useTheme } from "./hooks/useTheme";
import { ThemeToggle } from "./components/ui/ThemeToggle";

// Enrutado con hash: #/ lista · #/reel/<slug>/<pestaña> editor · #/perfiles[/<id>|/nuevo] perfiles de marca
const useHash = () => {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const f = () => setHash(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return hash;
};

export const App = () => {
  const hash = useHash();
  const { preferencia, cambiar } = useTheme();
  const m = hash.match(/^#\/reel\/([a-z0-9-]+)(?:\/(idea|guion|diseno|audio|render|exportar))?$/);
  // el editor de un reel ocupa toda la ventana, sin el encabezado de la lista
  if (m) {
    const pestana = (m[2] === "render" ? "exportar" : (m[2] ?? "guion")) as Pestana;
    return <EditorShell key={m[1]} slug={m[1]} pestana={pestana} />;
  }
  const perfiles = hash.match(/^#\/perfiles(?:\/([a-z0-9-]+|nuevo))?$/);
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <nav aria-label="Secciones" className="flex items-center gap-5">
            <a href="#/" className="flex items-center gap-2 font-semibold tracking-tight text-text">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
              Reels
            </a>
            <a href="#/perfiles" aria-current={perfiles ? "page" : undefined} className={`text-sm ${perfiles ? "text-text" : "text-text-muted hover:text-text"}`}>
              Perfiles de marca
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-text-muted sm:inline">Servidor local</span>
            <ThemeToggle valor={preferencia} onChange={cambiar} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        {perfiles ? <Perfiles id={perfiles[1]} /> : <ReelList />}
      </main>
    </div>
  );
};
