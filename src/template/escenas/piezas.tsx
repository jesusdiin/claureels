import React from "react";

// Piezas de la biblioteca: objetos dibujados en un cuadro de 400×400 (centro en 200,200).
// `t` son segundos desde que empieza la escena; las piezas se "construyen" al entrar.
// `k` identifica la instancia, para que los gradientes de dos piezas iguales no choquen.

export const NOMBRES_PIEZAS = ["vaso-espresso", "vaso-latte", "vaso-boba", "vaso-cold-brew", "grano", "hoja", "molecula", "cerebro", "luna", "cold-brew", "prensa", "taza-cafe", "hielo", "tetera", "cappuccino-capas", "capucha"];

export const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

type Base = { x: number; y: number; s: number; k: string; t: number };

const GLASS = "M 90 60 L 310 60 L 292 350 Q 290 362 276 362 L 124 362 Q 110 362 108 350 Z";

const VASOS: Record<string, { liquido: string; espuma?: string; espumaAlto?: number; nivel: number; pulpa?: "perlas" | "hielo"; popote?: boolean }> = {
  espresso: { liquido: "#4A2415", espuma: "#C98A4E", espumaAlto: 9, nivel: 250 },
  latte: { liquido: "#C68B5A", espuma: "#F5E6D0", espumaAlto: 56, nivel: 150 },
  boba: { liquido: "#C58D55", nivel: 120, pulpa: "perlas", popote: true },
  "cold-brew": { liquido: "#3A1D10", nivel: 130, pulpa: "hielo" },
};

const Vaso: React.FC<Base & { variante: string }> = ({ x, y, s, k, t, variante }) => {
  const v = VASOS[variante] ?? VASOS.latte;
  const p = ease(t / 1.2);
  const nivel = 362 - (362 - v.nivel) * p;
  const clip = `vaso-clip-${k}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={clip}>
          <path d={GLASS} />
        </clipPath>
      </defs>
      <ellipse cx={200} cy={372} rx={132} ry={14} fill="#000" opacity={0.35} />
      <g clipPath={`url(#${clip})`}>
        <rect x={0} y={nivel} width={400} height={400} fill={v.liquido} />
        {v.espuma && <rect x={0} y={nivel - (v.espumaAlto ?? 0) * p} width={400} height={(v.espumaAlto ?? 0) * p} fill={v.espuma} />}
        {v.pulpa === "perlas" &&
          [[128, 332], [158, 340], [188, 330], [218, 340], [248, 332], [173, 306], [203, 312], [233, 304]].map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={13} fill="#1F0E08" opacity={p} />
          ))}
        {v.pulpa === "hielo" &&
          [[130, 200], [200, 230], [250, 180]].map(([px, py], i) => (
            <rect key={i} x={px} y={py} width={58} height={58} rx={12} fill="#FFFFFF" opacity={0.28 * p} transform={`rotate(${i * 12 - 10} ${px + 29} ${py + 29})`} />
          ))}
      </g>
      <path d={GLASS} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
      <ellipse cx={200} cy={60} rx={110} ry={9} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={4} />
      <path d="M 124 100 L 142 300" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={11} strokeLinecap="round" />
      {v.popote && <path d="M 240 60 L 262 -40" stroke="#E94B6E" strokeWidth={14} strokeLinecap="round" />}
    </g>
  );
};

const Grano: React.FC<Base> = ({ x, y, s, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`grano-${k}`} cx="0.38" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#A86A3C" />
        <stop offset="1" stopColor="#2C160B" />
      </radialGradient>
    </defs>
    <ellipse cx={204} cy={372} rx={120} ry={14} fill="#000" opacity={0.35} />
    <ellipse cx={200} cy={200} rx={122} ry={162} transform="rotate(-18 200 200)" fill={`url(#grano-${k})`} />
    <path d="M 200 44 C 146 150 254 250 200 356" stroke="#1E0E06" strokeWidth={18} fill="none" strokeLinecap="round" />
    <ellipse cx={150} cy={130} rx={26} ry={44} transform="rotate(-18 150 130)" fill="#FFFFFF" opacity={0.14} />
  </g>
);

const Hoja: React.FC<Base> = ({ x, y, s, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <linearGradient id={`hoja-${k}`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#3F6A3A" />
        <stop offset="1" stopColor="#9CC47E" />
      </linearGradient>
    </defs>
    <ellipse cx={200} cy={372} rx={110} ry={12} fill="#000" opacity={0.35} />
    <path d="M 60 340 C 30 190 110 50 344 50 C 356 220 270 344 60 340 Z" fill={`url(#hoja-${k})`} />
    <path d="M 74 328 L 322 72" stroke="#2F4F2A" strokeWidth={8} strokeLinecap="round" />
    {[[140, 270, -40], [190, 220, -40], [240, 170, -40], [150, 240, 30], [200, 190, 30], [250, 140, 30]].map(([vx, vy, a], i) => (
      <path key={i} d={`M ${vx} ${vy} l 46 0`} stroke="#2F4F2A" strokeWidth={4} strokeLinecap="round" transform={`rotate(${a} ${vx} ${vy})`} opacity={0.6} />
    ))}
  </g>
);

const Molecula: React.FC<Base> = ({ x, y, s, t }) => {
  const esferas: [number, number, number, string][] = [
    [120, 140, 62, "#D9A06B"],
    [280, 120, 50, "#8A4E33"],
    [210, 268, 72, "#C98A5C"],
    [306, 306, 38, "#8A4E33"],
  ];
  const enlaces: [number, number, number, number][] = [
    [120, 140, 280, 120],
    [120, 140, 210, 268],
    [280, 120, 210, 268],
    [210, 268, 306, 306],
  ];
  const giro = t * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(giro) * 4} 200 200)`}>
      <ellipse cx={200} cy={380} rx={120} ry={12} fill="#000" opacity={0.3} />
      {enlaces.map(([ax, ay, bx, by], i) => (
        <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="#F6EDE6" strokeWidth={12} strokeLinecap="round" opacity={ease(t / 0.8)} />
      ))}
      {esferas.map(([cx, cy, r, c], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill={c} />
          <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.35} />
        </g>
      ))}
    </g>
  );
};

const Cerebro: React.FC<Base> = ({ x, y, s, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`cer-${k}`} cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#F0A8A6" />
        <stop offset="1" stopColor="#A9575C" />
      </radialGradient>
    </defs>
    <ellipse cx={200} cy={378} rx={120} ry={12} fill="#000" opacity={0.35} />
    <ellipse cx={150} cy={190} rx={118} ry={140} fill={`url(#cer-${k})`} />
    <ellipse cx={250} cy={190} rx={118} ry={140} fill={`url(#cer-${k})`} />
    {[
      "M 80 160 Q 120 130 150 170 T 200 200",
      "M 90 230 Q 130 210 160 250 T 210 270",
      "M 320 160 Q 280 130 250 170 T 200 200",
      "M 310 230 Q 270 210 240 250 T 190 270",
      "M 150 90 Q 170 120 150 150",
      "M 250 90 Q 230 120 250 150",
    ].map((d, i) => (
      <path key={i} d={d} stroke="#7E3D43" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
    ))}
    <path d="M 200 58 L 200 330" stroke="#7E3D43" strokeWidth={10} strokeLinecap="round" />
  </g>
);

const Luna: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`luna-${k}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFF6DC" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FFF6DC" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={200} cy={200} r={230} fill={`url(#luna-${k})`} opacity={0.6 + 0.3 * Math.sin(t * 1.5)} />
    <path d="M 230 56 A 150 150 0 1 0 344 296 A 124 124 0 0 1 230 56 Z" fill="#F3E7C9" />
    <circle cx={300} cy={110} r={7} fill="#F3E7C9" opacity={0.8} />
    <circle cx={332} cy={170} r={5} fill="#F3E7C9" opacity={0.6} />
  </g>
);


const Vapor: React.FC<{ x: number; y: number; t: number; alto?: number; n?: number }> = ({ x, y, t, alto = 140, n = 3 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const fase = (t * 0.5 + i / n) % 1;
      const dx = (i - (n - 1) / 2) * 26;
      return (
        <path
          key={i}
          d={`M ${x + dx} ${y} q 14 -${alto * 0.25} 0 -${alto * 0.5} t 0 -${alto * 0.5}`}
          stroke="#F6EDE6"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.5 * Math.sin(fase * Math.PI)}
          transform={`translate(0 ${-fase * 50})`}
        />
      );
    })}
  </g>
);

const ColdBrew: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <clipPath id={`cb-clip-${k}`}>
        <rect x={120} y={120} width={160} height={240} rx={34} />
      </clipPath>
    </defs>
    <ellipse cx={200} cy={372} rx={132} ry={14} fill="#000" opacity={0.35} />
    <rect x={120} y={120} width={160} height={240} rx={34} fill="#FFFFFF" opacity={0.1} />
    <g clipPath={`url(#cb-clip-${k})`}>
      <rect x={120} y={176} width={160} height={190} fill="#3A1D10" />
      <rect x={120} y={176} width={160} height={10} fill="#6A3D22" opacity={0.7} />
      <rect x={150} y={220} width={18} height={70} rx={9} fill="#FFFFFF" opacity={0.12} />
    </g>
    <rect x={120} y={120} width={160} height={240} rx={34} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
    <rect x={136} y={66} width={128} height={56} rx={14} fill="#8A8F96" />
    <rect x={142} y={72} width={116} height={12} rx={6} fill="#C4C9CF" opacity={0.7} />
    {[0, 1, 2].map((i) => {
      const p = (t * 0.8 + i / 3) % 1;
      return <ellipse key={i} cx={200} cy={126 + p * 44} rx={5} ry={8} fill="#6A3D22" opacity={1 - p} />;
    })}
  </g>
);

const Prensa: React.FC<Base> = ({ x, y, s, k, t }) => {
  const bajada = ease(t / 1.2);
  const piston = 150 + bajada * 80;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={200} cy={372} rx={130} ry={14} fill="#000" opacity={0.35} />
      <rect x={106} y={330} width={188} height={30} rx={12} fill="#2A1210" />
      <rect x={130} y={130} width={140} height={200} rx={18} fill="#FFFFFF" opacity={0.12} />
      <path d="M 130 250 L 270 250 L 270 312 Q 270 330 252 330 L 148 330 Q 130 330 130 312 Z" fill="#3A1D10" />
      <rect x={130} y={130} width={140} height={200} rx={18} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
      <line x1={200} y1={36} x2={200} y2={piston} stroke="#8A8F96" strokeWidth={12} strokeLinecap="round" />
      <rect x={146} y={piston} width={108} height={14} rx={7} fill="#C4C9CF" />
      <rect x={150} y={18} width={100} height={26} rx={13} fill="#2A1210" />
      <rect x={122} y={112} width={156} height={14} rx={7} fill="#C4C9CF" opacity={0.8} />
      <rect x={146} y={150} width={14} height={120} rx={7} fill="#FFFFFF" opacity={0.3} />
    </g>
  );
};

const TazaCafe: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={200} cy={348} rx={164} ry={30} fill="#E8DCCB" />
    <ellipse cx={200} cy={352} rx={150} ry={20} fill="#D6C7B0" opacity={0.6} />
    <path d="M 310 190 Q 366 186 360 240 Q 354 290 296 282" fill="none" stroke="#F6EDE6" strokeWidth={24} strokeLinecap="round" />
    <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" fill="#F6EDE6" />
    <path d="M 98 170 Q 200 200 302 170" fill="none" stroke="#E4D3BA" strokeWidth={6} />
    <ellipse cx={200} cy={150} rx={110} ry={24} fill="#5A2E1A" />
    <path d="M 200 150 C 180 132 150 140 150 152 C 150 166 186 170 200 158 C 214 170 250 166 250 152 C 250 140 220 132 200 150 Z" fill="#F5E6D0" opacity={0.9} />
    {[0, 1].map((i) => (
      <path key={i} d={`M ${170 + i * 60} 110 q 12 -30 0 -60`} stroke="#F6EDE6" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.35 + 0.2 * Math.sin(t * 2 + i)} />
    ))}
  </g>
);

const Hielo: React.FC<Base> = ({ x, y, s, k, t }) => {
  const cubos: [number, number, number, number][] = [[80, 190, 120, -6], [190, 110, 130, 8], [215, 270, 104, 14]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={200} cy={372} rx={130} ry={14} fill="#000" opacity={0.3} />
      {cubos.map(([cx, cy, l, r], i) => (
        <g key={i} transform={`translate(0 ${Math.sin(t * 1.6 + i) * 6}) rotate(${r} ${cx + l / 2} ${cy + l / 2})`}>
          <rect x={cx} y={cy} width={l} height={l} rx={18} fill="#DDF3F7" opacity={0.78} stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={4} />
          <rect x={cx + 14} y={cy + 14} width={l * 0.4} height={l * 0.18} rx={8} fill="#FFFFFF" opacity={0.7} />
          <rect x={cx + l * 0.55} y={cy + l * 0.6} width={l * 0.3} height={l * 0.12} rx={6} fill="#7FC7D8" opacity={0.5} />
        </g>
      ))}
    </g>
  );
};

const Tetera: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={200} cy={352} rx={150} ry={18} fill="#000" opacity={0.35} />
    <path d="M 290 222 Q 352 178 374 102" stroke="#2F5A3A" strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d="M 110 200 Q 56 200 66 262 Q 76 302 112 282" stroke="#2F5A3A" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M 110 230 Q 110 130 200 130 Q 290 130 290 230 Q 290 330 200 330 Q 110 330 110 230 Z" fill="#2F5A3A" />
    <path d="M 124 220 Q 200 240 276 220" fill="none" stroke="#8DB36B" strokeWidth={5} opacity={0.6} />
    <ellipse cx={200} cy={124} rx={30} ry={12} fill="#1F3A26" />
    <circle cx={200} cy={104} r={11} fill="#1F3A26" />
    {[0, 1].map((i) => (
      <path key={i} d={`M ${176 + i * 48} 90 q 12 -28 0 -56`} stroke="#F6EDE6" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.3 + 0.2 * Math.sin(t * 2 + i)} />
    ))}
  </g>
);

/** Taza con capas: el café oscuro abajo, la leche al centro y la espuma que se aclara con el tiempo. */
const CappuccinoCapas: React.FC<Base> = ({ x, y, s, k, t }) => {
  const p = ease(t / 1.6);
  const colorEspuma = p < 0.5 ? "#6B4327" : p < 0.85 ? "#B88A5C" : "#E8D2B0";
  const alturaEspuma = 46 + 20 * p;
  const clip = `cap-clip-${k}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={clip}>
          <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" />
        </clipPath>
      </defs>
      <ellipse cx={200} cy={352} rx={164} ry={28} fill="#000" opacity={0.3} />
      <path d="M 310 190 Q 366 186 360 240 Q 354 290 296 282" fill="none" stroke="#F6EDE6" strokeWidth={24} strokeLinecap="round" />
      <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" fill="#F6EDE6" />
      <g clipPath={`url(#${clip})`}>
        <rect x={80} y={230} width={240} height={100} fill="#4A2715" />
        <rect x={80} y={190} width={240} height={60 * p + 20} fill="#9C6D44" opacity={0.85} />
        <rect x={80} y={150} width={240} height={alturaEspuma} fill={colorEspuma} />
      </g>
      <path d="M 90 150 L 310 150 Q 302 300 200 316 Q 98 300 90 150 Z" fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={4} />
      <ellipse cx={200} cy={150} rx={110} ry={22} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={4} />
    </g>
  );
};

/** Capucha simple: forma geométrica café, sin rostro ni cuerpo. */
const Capucha: React.FC<Base> = ({ x, y, s, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.8) * 1.5} 200 340)`}>
    <ellipse cx={200} cy={352} rx={120} ry={14} fill="#000" opacity={0.3} />
    <path d="M 90 340 Q 90 120 200 80 Q 310 120 310 340 Z" fill="#6B3B20" />
    <path d="M 150 330 Q 200 170 250 330 Z" fill="#2A1210" />
    <path d="M 110 320 Q 118 160 180 110" fill="none" stroke="#FFFFFF" strokeOpacity={0.15} strokeWidth={10} strokeLinecap="round" />
  </g>
);

export const Pieza: React.FC<Base & { nombre: string }> = ({ nombre, ...p }) => {
  if (nombre.startsWith("vaso-")) return <Vaso {...p} variante={nombre.slice(5)} />;
  switch (nombre) {
    case "grano":
      return <Grano {...p} />;
    case "hoja":
      return <Hoja {...p} />;
    case "molecula":
      return <Molecula {...p} />;
    case "cerebro":
      return <Cerebro {...p} />;
    case "luna":
      return <Luna {...p} />;
    case "cold-brew":
      return <ColdBrew {...p} />;
    case "prensa":
      return <Prensa {...p} />;
    case "taza-cafe":
      return <TazaCafe {...p} />;
    case "hielo":
      return <Hielo {...p} />;
    case "tetera":
      return <Tetera {...p} />;
    case "cappuccino-capas":
      return <CappuccinoCapas {...p} />;
    case "capucha":
      return <Capucha {...p} />;
    default:
      return null;
  }
};
