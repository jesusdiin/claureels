import React from "react";
import { NOMBRES_PIEZAS, Pieza, ease } from "./piezas";
import { Widget, type Widget as WidgetT } from "./widgets";

// Escenarios de la marca. Cada uno tiene composición propia, cámara propia y forma propia de entrar
// el objeto héroe. Los elementos de apoyo se mueven durante toda la frase.
// t: segundos desde el inicio de la escena; dur: duración de la escena.

export type EscenaProps = { t: number; dur: number; objeto?: string; widget?: WidgetT };

type Camara = "paneo" | "zoom" | "subida";
type Entrada = "caer" | "subir" | "crecer" | "deslizar";

type MarcoProps = {
  id: string;
  fondo: [string, string];
  t: number;
  dur: number;
  camara: Camara;
  entrada: Entrada;
  objeto?: string;
  widget?: WidgetT;
  objetoS: number;
  objetoY: number;
  capas: React.ReactNode;
  frente?: React.ReactNode;
};

/** Movimiento de cámara sobre el conjunto (fondo, apoyos y objeto). */
const transformaCamara = (camara: Camara, t: number, dur: number) => {
  const p = Math.min(1, Math.max(0, t / Math.max(1, dur)));
  if (camara === "zoom") return `translate(540 960) scale(${1 + 0.08 * p}) translate(-540 -960)`;
  if (camara === "subida") return `translate(0 ${60 - 120 * p})`;
  return `translate(${-40 + 80 * p} 0)`;
};

/** Cómo entra el objeto héroe: caer, subir, crecer o deslizar. */
const transformaEntrada = (entrada: Entrada, t: number) => {
  const e = ease(t / 0.9);
  if (entrada === "caer") return `translate(0 ${-(1 - e) * 320})`;
  if (entrada === "subir") return `translate(0 ${(1 - e) * 320})`;
  if (entrada === "deslizar") return `translate(${(1 - e) * 360} 0)`;
  return `translate(540 900) scale(${0.55 + 0.45 * e}) translate(-540 -900)`;
};

const Marco: React.FC<MarcoProps> = (p) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`fondo-${p.id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.fondo[0]} />
        <stop offset="1" stopColor={p.fondo[1]} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill={`url(#fondo-${p.id})`} />
    <g transform={transformaCamara(p.camara, p.t, p.dur)}>
      {p.capas}
      {p.objeto && (
        <g transform={transformaEntrada(p.entrada, p.t)}>
          <Pieza nombre={p.objeto} k={p.id} t={p.t} x={540 - 200 * p.objetoS} y={p.objetoY} s={p.objetoS} />
        </g>
      )}
    </g>
    {p.frente}
    {p.widget && <Widget widget={p.widget} t={p.t} dur={p.dur} />}
  </svg>
);

/** Partículas que caen en bucle: gotas, hielo o granos durante toda la frase. */
const Lluvia: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; y1: number; velocidad: number; render: (i: number, x: number, y: number) => React.ReactNode }> = ({ t, n, x0, x1, y0, y1, velocidad, render }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const fase = (t * velocidad + i / n) % 1;
      const x = x0 + ((i * 137) % (x1 - x0));
      const y = y0 + fase * (y1 - y0);
      return <React.Fragment key={i}>{render(i, x, y)}</React.Fragment>;
    })}
  </g>
);

/** Barra cálida con bokeh, granos sobre el mostrador y tazas en fila. */
const Barra: React.FC<EscenaProps> = (p) => {
  const bokeh = Array.from({ length: 14 }).map((_, i) => ({
    x: (i * 233) % 1100 - 10,
    y: 120 + ((i * 419) % 900),
    r: 40 + ((i * 37) % 70),
    o: 0.05 + ((i * 13) % 10) / 120,
  }));
  return (
    <Marco
      id="barra"
      fondo={["#5A3626", "#1A0B08"]}
      t={p.t}
      dur={p.dur}
      camara="paneo"
      entrada="crecer"
      objeto={p.objeto ?? "vaso-latte"}
      widget={p.widget}
      objetoS={1.5}
      objetoY={1300 - 362 * 1.5}
      capas={
        <>
          {bokeh.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y + Math.sin(p.t + i) * 10} r={b.r} fill="#FFB86B" opacity={b.o} />
          ))}
          <rect x={-80} y={1300} width={1240} height={40} fill="#6B3B20" />
          <rect x={-80} y={1340} width={1240} height={580} fill="#2A1210" />
          <rect x={-80} y={1300} width={1240} height={6} fill="#C98A5C" opacity={0.6} />
          <Pieza nombre="grano" k="barra-g1" t={p.t} x={120} y={1250} s={0.32} />
          <Pieza nombre="grano" k="barra-g2" t={p.t} x={190} y={1262} s={0.26} />
          <Pieza nombre="grano" k="barra-g3" t={p.t} x={820} y={1256} s={0.3} />
        </>
      }
    />
  );
};

/** Cielo nocturno con luna y estrellas. */
const Noche: React.FC<EscenaProps> = (p) => {
  const estrellas = Array.from({ length: 22 }).map((_, i) => ({
    x: (i * 311) % 1080,
    y: 60 + ((i * 487) % 1000),
    r: 2 + (i % 3),
  }));
  return (
    <Marco
      id="noche"
      fondo={["#22304A", "#0A1020"]}
      t={p.t}
      dur={p.dur}
      camara="zoom"
      entrada="subir"
      objeto={p.objeto ?? "luna"}
      widget={p.widget}
      objetoS={1.5}
      objetoY={960 - 300}
      capas={
        <>
          {estrellas.map((e, i) => (
            <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#F3E7C9" opacity={0.35 + 0.5 * Math.abs(Math.sin(p.t * 1.3 + i))} />
          ))}
          <path d="M -80 1400 Q 200 1300 540 1380 T 1160 1360 L 1160 1920 L -80 1920 Z" fill="#0C1220" />
        </>
      }
    />
  );
};

/** Zoom a un detalle: un círculo con el objeto ampliado, como un microscopio. */
const Detalle: React.FC<EscenaProps> = (p) => {
  const zoom = 2.2 + 0.25 * ease(p.t / Math.max(1, p.dur));
  const puntos = Array.from({ length: 60 }).map((_, i) => ({
    x: 540 + Math.cos(i * 2.4) * (60 + ((i * 53) % 340)),
    y: 900 + Math.sin(i * 2.4) * (60 + ((i * 53) % 340)),
    r: 6 + (i % 5),
  }));
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <clipPath id="zoom-circulo">
          <circle cx={540} cy={900} r={440} />
        </clipPath>
        <radialGradient id="detalle-fondo" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#2B3A5E" />
          <stop offset="1" stopColor="#0A1020" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="#0A1020" />
      <circle cx={540} cy={900} r={470} fill="none" stroke="#C98A5C" strokeWidth={6} strokeDasharray="14 12" opacity={0.7} />
      <g clipPath="url(#zoom-circulo)">
        <rect x={0} y={400} width={1080} height={1000} fill="url(#detalle-fondo)" />
        {puntos.map((q, i) => (
          <circle key={i} cx={q.x} cy={q.y + Math.sin(p.t * 2 + i) * 4} r={q.r} fill="#B07BD0" opacity={0.25} />
        ))}
        <Pieza nombre={p.objeto ?? "molecula"} k="detalle" t={p.t} x={540 - 200 * zoom} y={900 - 200 * zoom} s={zoom} />
      </g>
      {p.widget && <Widget widget={p.widget} t={p.t} dur={p.dur} />}
    </svg>
  );
};

/** Mostrador con jarra de cold brew: goteo y hielo que cae. */
const MostradorColdBrew: React.FC<EscenaProps> = (p) => (
  <Marco
    id="mostrador-cold-brew"
    fondo={["#3A2014", "#120806"]}
    t={p.t}
    dur={p.dur}
    camara="zoom"
    entrada="caer"
    objeto={p.objeto ?? "cold-brew"}
    widget={p.widget}
    objetoS={1.5}
    objetoY={1380 - 372 * 1.5}
    capas={
      <>
        {[120, 300, 780, 930].map((x, i) => (
          <rect key={i} x={x} y={1010 - (i % 2) * 90} width={90} height={370 + (i % 2) * 90} rx={14} fill="#FFFFFF" opacity={0.05} />
        ))}
        <rect x={-80} y={1380} width={1240} height={40} fill="#6B3B20" />
        <rect x={-80} y={1420} width={1240} height={520} fill="#2A1210" />
        <Lluvia
          t={p.t}
          n={7}
          x0={300}
          x1={780}
          y0={260}
          y1={820}
          velocidad={0.35}
          render={(i, x, y) => <Pieza nombre="hielo" k={`mc-h${i}`} t={p.t + i} x={x - 40} y={y} s={0.3} />}
        />
      </>
    }
  />
);

/** Tueste: granos que caen en el tambor y humo que sube. */
const Tueste: React.FC<EscenaProps> = (p) => (
  <Marco
    id="tueste"
    fondo={["#4A2C1A", "#120A06"]}
    t={p.t}
    dur={p.dur}
    camara="subida"
    entrada="subir"
    objeto={p.objeto ?? "grano"}
    widget={p.widget}
    objetoS={1.4}
    objetoY={1380 - 362 * 1.4}
    capas={
      <>
        <rect x={300} y={520} width={480} height={560} rx={70} fill="#3A3A40" />
        <rect x={330} y={560} width={420} height={70} rx={30} fill="#55555E" />
        <circle cx={540} cy={860} r={120} fill="#22222A" stroke="#8A8F96" strokeWidth={14} />
        <circle cx={540} cy={860} r={70} fill="#FFB86B" opacity={0.3 + 0.1 * Math.sin(p.t * 3)} />
        <Lluvia
          t={p.t}
          n={8}
          x0={380}
          x1={700}
          y0={380}
          y1={560}
          velocidad={0.6}
          render={(i, x, y) => <Pieza nombre="grano" k={`tu-g${i}`} t={p.t} x={x} y={y} s={0.22} />}
        />
        {[0, 1, 2].map((i) => {
          const f = (p.t * 0.4 + i / 3) % 1;
          return (
            <path key={i} d={`M ${480 + i * 60} ${520 - f * 120} q 20 -40 0 -80`} stroke="#E8DCCB" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.4 * (1 - f)} />
          );
        })}
      </>
    }
  />
);

/** Amanecer en la ventana: el sol sube y la taza queda en primer plano. */
const Amanecer: React.FC<EscenaProps> = (p) => {
  const sol = 1080 - 560 * ease(p.t / Math.max(1, p.dur));
  return (
    <Marco
      id="amanecer"
      fondo={["#F3C98B", "#5A3626"]}
      t={p.t}
      dur={p.dur}
      camara="paneo"
      entrada="deslizar"
      objeto={p.objeto ?? "taza-cafe"}
      widget={p.widget}
      objetoS={1.6}
      objetoY={1300 - 348 * 1.6}
      capas={
        <>
          <circle cx={700} cy={sol} r={190} fill="#FFE2A8" opacity={0.85} />
          <circle cx={700} cy={sol} r={300} fill="#FFE2A8" opacity={0.12} />
          <rect x={-80} y={1300} width={1240} height={620} fill="#3E241B" />
          <rect x={-80} y={1300} width={1240} height={8} fill="#8A5230" />
        </>
      }
    />
  );
};

/** Laboratorio: tubos de ensayo con líquido y una gota que cae. */
const Laboratorio: React.FC<EscenaProps> = (p) => (
  <Marco
    id="laboratorio"
    fondo={["#0F2A2E", "#06141A"]}
    t={p.t}
    dur={p.dur}
    camara="paneo"
    entrada="deslizar"
    objeto={p.objeto ?? "molecula"}
    widget={p.widget}
    objetoS={1.3}
    objetoY={820}
    capas={
      <>
        {[
          { x: 120, c: "#7FD1C7" },
          { x: 360, c: "#E8A86B" },
          { x: 690, c: "#B07BD0" },
          { x: 900, c: "#7FD1C7" },
        ].map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={1000} width={70} height={380} rx={34} fill="#FFFFFF" opacity={0.08} stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={4} />
            <rect x={t.x + 4} y={1100 + i * 10} width={62} height={276} rx={30} fill={t.c} opacity={0.5} />
          </g>
        ))}
        <rect x={-80} y={1400} width={1240} height={6} fill="#7FD1C7" opacity={0.5} />
        <circle cx={395} cy={830 + ((p.t * 300) % 300)} r={10} fill="#E8A86B" opacity={0.9} />
      </>
    }
  />
);

/** Mesa de té: tetera, hojas que caen y vapor. */
const MesaTe: React.FC<EscenaProps> = (p) => (
  <Marco
    id="mesa-te"
    fondo={["#25351F", "#0B120C"]}
    t={p.t}
    dur={p.dur}
    camara="zoom"
    entrada="subir"
    objeto={p.objeto ?? "tetera"}
    widget={p.widget}
    objetoS={1.2}
    objetoY={1250 - 352 * 1.2}
    capas={
      <>
        <rect x={-80} y={1250} width={1240} height={8} fill="#6B3B20" />
        <rect x={-80} y={1258} width={1240} height={662} fill="#1A0F09" />
        <Lluvia
          t={p.t}
          n={5}
          x0={120}
          x1={960}
          y0={430}
          y1={1100}
          velocidad={0.25}
          render={(i, x, y) => <Pieza nombre="hoja" k={`mt-h${i}`} t={p.t} x={x} y={y} s={0.22} />}
        />
      </>
    }
  />
);

/** Cocina de hielo: cubos cayendo sobre un fondo azul frío. */
const CocinaHielo: React.FC<EscenaProps> = (p) => (
  <Marco
    id="cocina-hielo"
    fondo={["#1E3A4A", "#081319"]}
    t={p.t}
    dur={p.dur}
    camara="paneo"
    entrada="caer"
    objeto={p.objeto ?? "hielo"}
    widget={p.widget}
    objetoS={1.6}
    objetoY={1000 - 372 * 1.6 + 200}
    capas={
      <>
        <Lluvia
          t={p.t}
          n={9}
          x0={100}
          x1={980}
          y0={430}
          y1={1100}
          velocidad={0.3}
          render={(i, x, y) => <Pieza nombre="hielo" k={`ch-${i}`} t={p.t + i} x={x} y={y} s={0.22} />}
        />
      </>
    }
  />
);


/** Origen de una palabra: una hoja de pergamino con la capucha y la taza. */
const Origen: React.FC<EscenaProps> = (p) => (
  <Marco
    id="origen"
    fondo={["#E8CFA6", "#7A4A2A"]}
    t={p.t}
    dur={p.dur}
    camara="paneo"
    entrada="deslizar"
    objeto={p.objeto ?? "capucha"}
    widget={p.widget}
    objetoS={1.5}
    objetoY={1300 - 352 * 1.5}
    capas={
      <>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={120} y={300 + i * 110} width={840} height={3} fill="#6B3B20" opacity={0.25} />
        ))}
        <rect x={-80} y={1300} width={1240} height={8} fill="#6B3B20" />
        <rect x={-80} y={1308} width={1240} height={612} fill="#3E241B" />
      </>
    }
  />
);

export const ESCENAS: Record<string, React.FC<EscenaProps>> = {
  barra: Barra,
  noche: Noche,
  detalle: Detalle,
  "mostrador-cold-brew": MostradorColdBrew,
  tueste: Tueste,
  amanecer: Amanecer,
  laboratorio: Laboratorio,
  "mesa-te": MesaTe,
  "cocina-hielo": CocinaHielo,
  origen: Origen,
};

export const ESCENA_NOMBRES = Object.keys(ESCENAS);
export { NOMBRES_PIEZAS };
