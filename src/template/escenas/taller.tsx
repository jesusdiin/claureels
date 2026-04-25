import { EscenaProps, Lluvia, Marco } from "./base";
import { ease } from "../CafeScene";
import { Pieza } from "./piezas";
import React from "react";

/** Amanecer en la ventana: el sol sube y la taza queda en primer plano. */
export const Amanecer: React.FC<EscenaProps> = (p) => {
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
export const Laboratorio: React.FC<EscenaProps> = (p) => (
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
export const MesaTe: React.FC<EscenaProps> = (p) => (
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
export const CocinaHielo: React.FC<EscenaProps> = (p) => (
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
export const Origen: React.FC<EscenaProps> = (p) => (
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
