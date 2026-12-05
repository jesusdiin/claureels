import { useEffect, useState } from "react";
import { ReelList } from "./views/ReelList";
import { ReelEditor } from "./views/ReelEditor";
import type { Paso } from "./components/ui/Stepper";
import { useTheme } from "./hooks/useTheme";
import { ThemeToggle } from "./components/ui/ThemeToggle";

// Enrutado con hash: #/ lista · #/reel/<slug>/<paso> editor por etapas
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
  const m = hash.match(/^#\/reel\/([a-z0-9-]+)(?:\/(idea|guion|diseno|audio|render))?$/);
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <a href="#/" className="flex items-center gap-2 font-semibold tracking-tight text-text">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
            Reels
            <span className="font-normal text-text-muted">· Boba & Coffee</span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-text-muted sm:inline">Servidor local</span>
            <ThemeToggle valor={preferencia} onChange={cambiar} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        {m ? <ReelEditor key={m[1]} slug={m[1]} paso={(m[2] ?? "idea") as Paso} /> : <ReelList />}
      </main>
    </div>
  );
};
