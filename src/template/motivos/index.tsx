import React from "react";

// Motivos vectoriales (SVG) para la escena "motivos". viewBox 400×400, estilo plano de la marca.
// Para añadir uno: crea su componente aquí, regístralo en MOTIVOS y añade su nombre a catalogo.json (lista compartida con la CLI y el portal).

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 400 400" width="100%" height="100%">
    {children}
  </svg>
);

const Planta = () => (
  <Svg>
    <path d="M200 392 C198 300 202 220 200 120" stroke="#6B4A2E" strokeWidth="10" fill="none" strokeLinecap="round" />
    <ellipse cx="128" cy="252" rx="62" ry="28" transform="rotate(-28 128 252)" fill="#5E8A4E" />
    <ellipse cx="274" cy="212" rx="62" ry="28" transform="rotate(28 274 212)" fill="#6E9B58" />
    <ellipse cx="140" cy="150" rx="50" ry="22" transform="rotate(-35 140 150)" fill="#6E9B58" />
    <ellipse cx="262" cy="104" rx="46" ry="20" transform="rotate(30 262 104)" fill="#5E8A4E" />
    {[[166, 118], [196, 100], [226, 118], [180, 146], [212, 150]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="17" fill="#B8262E" />
        <circle cx={x - 5} cy={y - 6} r="4" fill="#F6A3A0" opacity="0.7" />
      </g>
    ))}
  </Svg>
);

const Cereza = () => (
  <Svg>
    <path d="M196 70 C200 110 214 132 246 142" stroke="#5E4028" strokeWidth="9" fill="none" strokeLinecap="round" />
    <ellipse cx="282" cy="108" rx="54" ry="20" transform="rotate(-18 282 108)" fill="#5E8A4E" />
    <circle cx="190" cy="250" r="112" fill="#B8262E" />
    <circle cx="146" cy="206" r="26" fill="#E9605A" opacity="0.55" />
  </Svg>
);

const Semilla = () => (
  <Svg>
    <circle cx="200" cy="200" r="150" fill="#B8262E" />
    <circle cx="200" cy="200" r="132" fill="#D2484C" />
    <ellipse cx="164" cy="200" rx="34" ry="52" transform="rotate(-12 164 200)" fill="#7A4A2A" />
    <ellipse cx="236" cy="200" rx="34" ry="52" transform="rotate(12 236 200)" fill="#7A4A2A" />
    <path d="M164 160 Q170 200 160 244" stroke="#3E2314" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M236 160 Q230 200 240 244" stroke="#3E2314" strokeWidth="6" fill="none" strokeLinecap="round" />
  </Svg>
);

const GranoTostado = () => (
  <Svg>
    <ellipse cx="200" cy="200" rx="112" ry="152" transform="rotate(-18 200 200)" fill="#6B3B20" />
    <ellipse cx="172" cy="150" rx="36" ry="60" transform="rotate(-18 172 150)" fill="#8A5230" opacity="0.6" />
    <path d="M196 56 C140 150 262 250 204 344" stroke="#2C160B" strokeWidth="14" fill="none" strokeLinecap="round" />
  </Svg>
);

const Taza = () => (
  <Svg>
    <ellipse cx="200" cy="332" rx="158" ry="30" fill="#E8DCCB" />
    <path d="M292 196 C350 196 350 292 282 298" stroke="#F6EDE6" strokeWidth="18" fill="none" strokeLinecap="round" />
    <path d="M104 166 L296 166 L274 316 Q200 338 126 316 Z" fill="#F6EDE6" />
    <path d="M118 236 L282 236 L274 316 Q200 338 126 316 Z" fill="#C98A5C" />
    <ellipse cx="200" cy="166" rx="96" ry="18" fill="#5A3020" />
  </Svg>
);

const Hoja = () => (
  <Svg>
    <path d="M200 380 C90 300 80 150 200 40 C320 150 310 300 200 380 Z" fill="#5E8A4E" />
    <path d="M200 380 L200 90" stroke="#3F6236" strokeWidth="8" strokeLinecap="round" />
    {[150, 200, 250].map((y) => (
      <path key={y} d={`M200 ${y} L140 ${y - 34} M200 ${y} L260 ${y - 34}`} stroke="#3F6236" strokeWidth="5" strokeLinecap="round" />
    ))}
  </Svg>
);


const Luna = () => (
  <Svg>
    <path d="M236 52 A150 150 0 1 0 348 292 A124 124 0 0 1 236 52 Z" fill="#F3E7C9" />
    <circle cx="300" cy="110" r="7" fill="#F3E7C9" opacity="0.8" />
    <circle cx="332" cy="170" r="5" fill="#F3E7C9" opacity="0.6" />
    <circle cx="90" cy="90" r="4" fill="#F3E7C9" opacity="0.7" />
  </Svg>
);

const Cerebro = () => (
  <Svg>
    <path d="M200 110 C150 80 90 110 100 170 C70 190 80 260 130 270 C140 320 200 330 200 300 C200 330 260 320 270 270 C320 260 330 190 300 170 C310 110 250 80 200 110 Z" fill="#D98C8C" />
    <path d="M200 110 L200 300" stroke="#A65A60" strokeWidth="7" strokeLinecap="round" />
    <path d="M150 150 Q170 170 150 200 M250 150 Q230 170 250 200" stroke="#A65A60" strokeWidth="6" fill="none" strokeLinecap="round" />
  </Svg>
);

const Reloj = () => (
  <Svg>
    <circle cx="200" cy="200" r="138" fill="#F6EDE6" stroke="#5A3626" strokeWidth="16" />
    <path d="M200 200 L200 116 M200 200 L262 232" stroke="#2A1210" strokeWidth="14" strokeLinecap="round" />
    <circle cx="200" cy="200" r="13" fill="#C98A5C" />
    {[0, 90, 180, 270].map((a) => (
      <circle key={a} cx={200 + 112 * Math.sin((a * Math.PI) / 180)} cy={200 - 112 * Math.cos((a * Math.PI) / 180)} r="7" fill="#5A3626" />
    ))}
  </Svg>
);

const Molecula = () => (
  <Svg>
    <path d="M120 150 L280 140 M120 150 L200 260 M280 140 L300 280 M200 260 L300 280 M200 260 L110 290" stroke="#F6EDE6" strokeWidth="12" strokeLinecap="round" />
    <circle cx="120" cy="150" r="42" fill="#C98A5C" />
    <circle cx="280" cy="140" r="36" fill="#8A4E33" />
    <circle cx="200" cy="260" r="46" fill="#C98A5C" />
    <circle cx="300" cy="280" r="30" fill="#8A4E33" />
    <circle cx="110" cy="290" r="28" fill="#8A4E33" />
  </Svg>
);

const PerlaBoba = () => (
  <Svg>
    {[[120, 250], [200, 250], [280, 250], [160, 170], [240, 170], [200, 100]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="42" fill="#3B2016" />
        <circle cx={x - 14} cy={y - 14} r="10" fill="#8A5A3A" opacity="0.8" />
      </g>
    ))}
  </Svg>
);

const VasoBoba = () => (
  <Svg>
    <path d="M235 140 L270 40" stroke="#E94B6E" strokeWidth="14" strokeLinecap="round" />
    <path d="M120 140 L280 140 L262 360 Q200 380 138 360 Z" fill="#F6EDE6" opacity="0.85" />
    <path d="M128 190 L272 190 L262 360 Q200 380 138 360 Z" fill="#D7A46A" />
    {[[160, 330], [200, 340], [240, 330], [180, 300], [222, 300]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="20" fill="#2A1210" />
    ))}
    <rect x="110" y="128" width="180" height="22" rx="8" fill="#3B2016" />
  </Svg>
);

const Espresso = () => (
  <Svg>
    <ellipse cx="200" cy="300" rx="130" ry="26" fill="#E8DCCB" />
    <path d="M130 200 L270 200 Q262 290 200 290 Q138 290 130 200 Z" fill="#F6EDE6" />
    <ellipse cx="200" cy="200" rx="70" ry="14" fill="#6B3B20" />
    <path d="M180 150 Q168 120 186 92 M220 150 Q208 120 226 92" stroke="#F6EDE6" strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.7" />
  </Svg>
);

const Leche = () => (
  <Svg>
    <path d="M200 60 C260 150 300 200 300 260 A100 100 0 0 1 100 260 C100 200 140 150 200 60 Z" fill="#F6EDE6" />
    <path d="M150 250 Q160 210 190 200" stroke="#FFFFFF" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.8" />
  </Svg>
);

const Hielo = () => (
  <Svg>
    <polygon points="200,110 300,150 200,190 100,150" fill="#DDF3F7" />
    <polygon points="100,150 200,190 200,300 100,260" fill="#A9DDE8" />
    <polygon points="200,190 300,150 300,260 200,300" fill="#7FC7D8" />
  </Svg>
);

const HojaTe = () => (
  <Svg>
    <path d="M120 300 C100 180 180 90 300 90 C310 200 250 300 120 300 Z" fill="#8DB36B" />
    <path d="M120 300 L280 110" stroke="#55703A" strokeWidth="6" strokeLinecap="round" />
  </Svg>
);

const Gota = () => (
  <Svg>
    <path d="M200 60 C260 150 300 200 300 260 A100 100 0 0 1 100 260 C100 200 140 150 200 60 Z" fill="#6CB4C9" />
    <path d="M150 250 Q160 210 190 200" stroke="#D8F0F6" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.8" />
  </Svg>
);

const Zzz = () => (
  <Svg>
    <path d="M60 110 H150 L60 200 H150" stroke="#F3E7C9" strokeWidth="18" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M170 210 H240 L170 280 H240" stroke="#F3E7C9" strokeWidth="14" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M250 290 H305 L250 345 H305" stroke="#F3E7C9" strokeWidth="11" fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </Svg>
);

export const MOTIVOS: Record<string, React.FC> = {
  planta: Planta,
  cereza: Cereza,
  semilla: Semilla,
  "grano-tostado": GranoTostado,
  taza: Taza,
  hoja: Hoja,
  luna: Luna,
  cerebro: Cerebro,
  reloj: Reloj,
  molecula: Molecula,
  "perla-boba": PerlaBoba,
  "vaso-boba": VasoBoba,
  espresso: Espresso,
  leche: Leche,
  hielo: Hielo,
  "hoja-te": HojaTe,
  gota: Gota,
  zzz: Zzz,
};
