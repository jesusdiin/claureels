import { EscenaProps, Lluvia, Marco } from "./base";
import { Pieza } from "./piezas";
import { ease } from "../CafeScene";
import { Widget } from "./widgets";
import React from "react";

/** Barra cálida con bokeh, granos sobre el mostrador y tazas en fila. */
export const Barra: React.FC<EscenaProps> = (p) => {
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
export const Noche: React.FC<EscenaProps> = (p) => {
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
export const Detalle: React.FC<EscenaProps> = (p) => {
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
export const MostradorColdBrew: React.FC<EscenaProps> = (p) => (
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
export const Tueste: React.FC<EscenaProps> = (p) => (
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
