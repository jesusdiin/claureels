import React from "react";
import { interpolate } from "remotion";
import { useColores } from "./marca";

/** Datos de la tarjeta: salen del dato grande (stat) y de las etiquetas del guion. */
export type CardData = {
  caption: string;
  value: string;
  unit: string;
  rows: { label: string; value?: string }[];
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Pantalla de tarjeta para el teléfono: el dato grande del Reel y sus etiquetas, en el estilo oscuro de la app.
 * Sustituye a la maqueta POS cuando el Reel no es de la demo.
 */
export const CardScreen: React.FC<{ f: number; data: CardData }> = ({ f, data }) => {
  const c = useColores();
  const entrada = interpolate(f, [0, 12], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#1E1E1E",
        color: c.textoClaro,
        fontFamily: "Poppins, sans-serif",
        padding: "160px 56px 0",
        display: "flex",
        flexDirection: "column",
        gap: 30,
        opacity: entrada,
      }}
    >
      <div style={{ fontSize: 34, color: c.suave }}>{data.caption}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontSize: 200, fontWeight: 700, color: c.acento, lineHeight: 1 }}>{data.value}</span>
        {data.unit && <span style={{ fontSize: 68, fontWeight: 500, color: c.acento }}>{data.unit}</span>}
      </div>
      <div style={{ height: 2, background: "rgba(255,255,255,0.08)" }} />
      {data.rows.map((r, i) => {
        const a = interpolate(f, [8 + i * 8, 20 + i * 8], [0, 1], clamp);
        return (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: a, gap: 16 }}>
            <span style={{ fontSize: 42, color: c.textoClaro }}>{r.label}</span>
            {r.value && <span style={{ fontSize: 46, fontWeight: 700, color: c.brillo }}>{r.value}</span>}
          </div>
        );
      })}
    </div>
  );
};
