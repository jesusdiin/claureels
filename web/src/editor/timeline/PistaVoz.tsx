import { useEffect, useRef, useState } from "react";
import { urlPublic } from "../../api";
import { useEditor } from "../contexto";
import { MARGEN } from "./LineaDeTiempo";

/** Envolvente de la voz: el pico de cada centésima de segundo (se calcula una vez por archivo). */
type Envolvente = { picos: Float32Array; porSeg: number; dur: number };
const POR_SEG = 100;

const useEnvolvente = (url: string | null) => {
  const [env, setEnv] = useState<Envolvente | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    if (!url) return setEnv(null);
    let vivo = true;
    setFallo(false);
    const ctx = new AudioContext();
    fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => ctx.decodeAudioData(b))
      .then((audio) => {
        const datos = audio.getChannelData(0);
        const n = Math.ceil(audio.duration * POR_SEG);
        const tam = Math.floor(audio.sampleRate / POR_SEG);
        const picos = new Float32Array(n);
        let max = 0;
        for (let k = 0; k < n; k++) {
          let p = 0;
          for (let j = k * tam, fin = Math.min(datos.length, j + tam); j < fin; j++) p = Math.max(p, Math.abs(datos[j]));
          picos[k] = p;
          max = Math.max(max, p);
        }
        if (max > 0) for (let k = 0; k < n; k++) picos[k] /= max;
        if (vivo) setEnv({ picos, porSeg: POR_SEG, dur: audio.duration });
      })
      .catch(() => vivo && setFallo(true))
      .finally(() => ctx.close());
    return () => {
      vivo = false;
    };
  }, [url]);
  return { env, fallo };
};

/** Pista de voz: forma de onda de voz.mp3, con aviso si no coincide con el guion o no se usa en el video. */
export const PistaVoz = ({ ancho, alto }: { ancho: number; alto: number }) => {
  const { slug, detalle, json, zoom, version, ir } = useEditor();
  const url = detalle.tieneVoz ? `${urlPublic(`${slug}/voz.mp3`)}?v=${version}` : null;
  const { env, fallo } = useEnvolvente(url);
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = lienzo.current;
    if (!c || !env) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.min(ancho, 16000);
    c.width = Math.floor(w * dpr);
    c.height = Math.floor(alto * dpr);
    c.style.width = `${w}px`;
    c.style.height = `${alto}px`;
    const g = c.getContext("2d")!;
    g.scale(dpr, dpr);
    g.clearRect(0, 0, w, alto);
    g.fillStyle = getComputedStyle(c).getPropertyValue("--pista-voz").trim() || "#34d399";
    const medio = alto / 2;
    const fin = Math.min(w, MARGEN + env.dur * zoom);
    for (let x = MARGEN; x < fin; x += 2) {
      const a = Math.floor(((x - MARGEN) / zoom) * env.porSeg);
      const b = Math.max(a + 1, Math.floor(((x + 2 - MARGEN) / zoom) * env.porSeg));
      let p = 0;
      for (let k = a; k < b && k < env.picos.length; k++) p = Math.max(p, env.picos[k]);
      const h = Math.max(1, p * (alto - 8));
      g.fillRect(x, medio - h / 2, 1.5, h);
    }
  }, [env, zoom, ancho, alto]);

  if (!detalle.tieneVoz) {
    return (
      <div className="absolute inset-0 flex items-center px-3 text-[11px] text-text-muted">
        Sin voz.{" "}
        <button type="button" className="ml-1 text-accent hover:underline" onClick={() => ir("audio")}>
          Generarla en Audio
        </button>
      </div>
    );
  }
  const desfasada = detalle.vozEstado === "stale";
  return (
    <div className="absolute inset-0">
      <canvas ref={lienzo} className={json.voice ? "" : "opacity-35"} aria-label="Forma de onda de la voz" role="img" />
      {(desfasada || !json.voice || fallo) && (
        <span className="absolute top-1 left-2 rounded bg-canvas/90 px-1.5 py-0.5 text-[10px] text-warning">
          {fallo ? "No se pudo leer voz.mp3" : !json.voice ? "No se usa en el video" : "No coincide con el guion actual: regénerala en Audio"}
        </span>
      )}
    </div>
  );
};
