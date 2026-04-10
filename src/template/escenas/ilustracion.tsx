import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import type { Mov, Movimiento } from "./movimiento";

/**
 * Ilustración vertical de una frase (SVG en public/<slug>/escenas/NN.svg), a pantalla completa.
 *
 * Tres capas de movimiento, todas calculadas desde `t` (segundos desde el inicio de la frase),
 * sin CSS keyframes: el render es determinista.
 *
 * 1. Cámara: zoom suave sobre toda la imagen, sin paneo lateral.
 * 2. Movimiento de la frase: función escrita para esa frase (movimiento.ts). Mueve objetos nombrados
 *    (id="obj-…") y, con la clave "escena", la ilustración completa.
 * 3. Ambiente: partículas de polvo que suben en bucle.
 */

const num = (v: number | undefined, por: number) => (Number.isFinite(v) ? (v as number) * por : undefined);

/** Transform SVG de un objeto: primero se desplaza, gira y escala, y luego conserva su transform base. */
const transformDe = (m: Mov) =>
  `translate(${num(m.x, 1) ?? 0} ${num(m.y, 1) ?? 0}) rotate(${num(m.r, 1) ?? 0}) scale(${num(m.s, 1) ?? 1})`;

/** Número estable a partir de un texto: misma imagen, mismas partículas. */
const hash = (texto: string) => {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619) >>> 0;
  return h;
};
const aleatorio = (semilla: number, k: number) => {
  const x = Math.sin(semilla * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const IlustracionAnimada: React.FC<{ src: string; t: number; movimiento?: Movimiento }> = ({ src, t, movimiento }) => {
  const [markup, setMarkup] = useState<string | null>(null);
  const [handle] = useState(() => delayRender(`ilustración ${src}`));
  const cont = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);

  // Carga el SVG validado; el render espera hasta que esté listo.
  useEffect(() => {
    let cancelado = false;
    fetch(staticFile(src))
      .then((r) => {
        if (!r.ok) throw new Error(`No se encontró ${src} (${r.status})`);
        return r.text();
      })
      .then((texto) => {
        if (!cancelado) setMarkup(texto);
        continueRender(handle);
      })
      .catch((e) => {
        continueRender(handle);
        throw e;
      });
    return () => {
      cancelado = true;
    };
  }, [src, handle]);

  // Movimiento de la frase en este instante: objetos nombrados y la escena completa.
  useLayoutEffect(() => {
    const raiz = cont.current;
    const marco = escena.current;
    if (!raiz || !marco || !markup) return;
    const ids = Array.from(raiz.querySelectorAll<SVGElement>('[id^="obj-"]')).map((e) => e.id);
    const mov = movimiento ? movimiento(t, ids) : {};

    const m = mov.escena;
    marco.style.transform = m ? `translate(${num(m.x, 1) ?? 0}px, ${num(m.y, 1) ?? 0}px) rotate(${num(m.r, 1) ?? 0}deg) scale(${num(m.s, 1) ?? 1})` : "";
    marco.style.opacity = m && Number.isFinite(m.o) ? String(m.o) : "1";

    for (const id of ids) {
      const el = raiz.querySelector<SVGElement>(`[id="${id}"]`);
      if (!el) continue;
      const base = el.getAttribute("data-base-transform") ?? el.getAttribute("transform") ?? "";
      el.setAttribute("data-base-transform", base);
      el.style.transformBox = "fill-box";
      el.style.transformOrigin = "50% 100%"; // los objetos se mueven desde su base o sus pies
      const o = mov[id];
      el.setAttribute("transform", o ? `${transformDe(o)} ${base}`.trim() : base);
      el.style.opacity = o && Number.isFinite(o.o) ? String(o.o) : "1";
    }
    raiz.setAttribute("data-movimiento-aplicado", String(ids.filter((id) => mov[id]).length));
  }, [markup, t, movimiento]);

  const semilla = hash(src);
  // cámara: solo un zoom suave de 1.00 a 1.03 en los primeros 4 s; sin paneo lateral (el movimiento lo decide la frase)
  const general = `scale(${1 + 0.03 * Math.min(1, t / 4)})`;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
      <div ref={escena} style={{ position: "absolute", inset: 0, transformOrigin: "50% 50%" }}>
        <div
          ref={cont}
          style={{ position: "absolute", inset: 0, transform: markup ? general : undefined, transformOrigin: "50% 50%" }}
          dangerouslySetInnerHTML={
            markup ? { __html: markup.replace(/<svg([^>]*)>/i, (_m, attrs) => `<svg${attrs} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">`) } : undefined
          }
        />
      </div>
      {markup &&
        Array.from({ length: 10 }, (_, k) => {
          const x0 = 100 + aleatorio(semilla, k) * 880;
          const y0 = 1500 + aleatorio(semilla, k + 20) * 300;
          const fase = aleatorio(semilla, k + 40);
          const ciclo = ((t + fase * 4) * 0.2) % 1; // sube una vez cada 5 s
          const y = y0 - ciclo * 900;
          const x = x0 + Math.sin((t + fase * 6) * 1.1) * 16;
          const tam = 14 + aleatorio(semilla, k + 60) * 12;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: tam,
                height: tam,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,236,200,0.95) 0%, rgba(255,236,200,0) 70%)",
                opacity: Math.sin(ciclo * Math.PI) * 0.9,
              }}
            />
          );
        })}
    </div>
  );
};
