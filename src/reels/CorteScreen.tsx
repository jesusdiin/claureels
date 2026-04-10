import React from "react";
import { interpolate, spring } from "remotion";
import { FPS } from "../theme";

/**
 * MAQUETA provisional de la pantalla "Corte de caja" en el estilo oscuro de la app.
 * Sustitúyela por la grabación real: en corteDeCaja.ts cambia `recording` a
 * { kind: "video", src: "corte-de-caja/app.mp4", durationInFrames, startAt }.
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const UI = "Poppins, sans-serif";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export const CORTE = { efectivo: 2940, tarjeta: 1920, ventas: 38 };

const Tap: React.FC<{ x: number; y: number; at: number; f: number }> = ({ x, y, at, f }) => {
  const p = (f - at * FPS) / 14;
  if (p < 0 || p > 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 40,
        top: y - 40,
        width: 80,
        height: 80,
        borderRadius: 40,
        background: "rgba(255,255,255,0.35)",
        transform: `scale(${0.5 + p})`,
        opacity: 1 - p,
      }}
    />
  );
};

export const CorteScreen: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const total = CORTE.efectivo + CORTE.tarjeta;
  const count = interpolate(t, [3.46, 4.25], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const split = interpolate(t, [6.3, 7.06], [0, 1], clamp);
  const typed = Math.floor(interpolate(t, [9.88, 10.85], [0, 4], clamp));
  const typedStr = ["", "2", "2,9", "2,94", "2,940"][typed];
  const diff = spring({ frame: f - 11.55 * FPS, fps: FPS, config: { damping: 14 } });
  const pressed = t > 12.66 && t < 12.87;
  const done = spring({ frame: f - 13.01 * FPS, fps: FPS, config: { damping: 15 } });
  const hl = (a: number, b: number) => interpolate(t, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], clamp);
  const hlEf = Math.max(hl(6.55, 9.6), 0);

  const card: React.CSSProperties = { background: "#2A2A2A", borderRadius: 18, padding: "20px 22px", marginBottom: 14 };
  return (
    <div style={{ width: 512, height: 1126, background: "#1C1C1C", fontFamily: UI, color: "#F2F2F2", position: "relative", overflow: "hidden" }}>
      {/* barra de estado */}
      <div style={{ height: 78, background: "#6E6E6E", display: "flex", alignItems: "center", padding: "0 44px", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 600, fontSize: 21 }}>9:58</span>
        <div style={{ width: 150, height: 44, borderRadius: 22, background: "#000" }} />
        <span style={{ fontSize: 18, letterSpacing: 2 }}>●●●</span>
      </div>
      <div style={{ padding: "22px 22px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 28 }}>Corte de caja</div>
            <div style={{ fontSize: 17, color: "#9A9A9A" }}>Hoy · turno completo</div>
          </div>
          <div style={{ fontSize: 16, padding: "8px 14px", borderRadius: 12, background: "#333" }}>Hoy ▾</div>
        </div>

        <div style={{ ...card, padding: "26px 22px" }}>
          <div style={{ fontSize: 17, color: "#A8A8A8" }}>Ventas del día</div>
          <div style={{ fontSize: 54, fontWeight: 700, letterSpacing: -1 }}>{fmt(total * count)}</div>
          <div style={{ fontSize: 17, color: "#A8A8A8" }}>{Math.round(CORTE.ventas * count)} ventas</div>
        </div>

        <div style={card}>
          <div style={{ fontSize: 17, color: "#A8A8A8", marginBottom: 12 }}>Por método de pago</div>
          {[
            { k: "Efectivo", v: CORTE.efectivo, c: "#E2B07F", h: hlEf },
            { k: "Tarjeta", v: CORTE.tarjeta, c: "#9DB4E0", h: hl(7.82, 9.6) },
          ].map((r) => (
            <div key={r.k} style={{ marginBottom: 14, padding: 10, margin: "0 -10px 8px", borderRadius: 12, background: `rgba(255,255,255,${0.07 * r.h})` }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21 }}>
                <span>{r.k}</span>
                <span style={{ fontWeight: 600 }}>{fmt(r.v * split)}</span>
              </div>
              <div style={{ height: 10, borderRadius: 5, background: "#3A3A3A", marginTop: 8 }}>
                <div style={{ height: 10, borderRadius: 5, width: `${(r.v / total) * 100 * split}%`, background: r.c }} />
              </div>
            </div>
          ))}
        </div>

        <div style={card}>
          <div style={{ fontSize: 17, color: "#A8A8A8", marginBottom: 10 }}>Efectivo contado en cajón</div>
          <div
            style={{
              height: 62,
              borderRadius: 12,
              border: `2px solid ${t > 9.67 && t < 11.55 ? "#DADADA" : "#444"}`,
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              fontSize: 28,
              fontWeight: 600,
            }}
          >
            ${typedStr}
            {t > 9.67 && t < 11.55 && Math.floor(f / 8) % 2 === 0 && <span style={{ fontWeight: 300 }}>|</span>}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 21, opacity: diff }}>
            <span>Diferencia</span>
            <span style={{ color: "#6BD08F", fontWeight: 700 }}>$0 · cuadra</span>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 22,
          right: 22,
          bottom: 40,
          height: 66,
          borderRadius: 16,
          background: pressed ? "#BDBDBD" : "#EDEDED",
          color: "#1C1C1C",
          fontSize: 23,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Cerrar corte
      </div>

      {/* hoja de confirmación */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 430,
          background: "#262626",
          borderRadius: "28px 28px 0 0",
          transform: `translateY(${(1 - done) * 460}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <div style={{ width: 92, height: 92, borderRadius: 46, background: "#2F6B45", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>✓</div>
        <div style={{ fontSize: 28, fontWeight: 600 }}>Corte guardado</div>
        <div style={{ fontSize: 18, color: "#A8A8A8" }}>{fmt(total)} · {CORTE.ventas} ventas · $0 diferencia</div>
      </div>

      <Tap x={256} y={600} at={6.3} f={f} />
      <Tap x={256} y={760} at={9.67} f={f} />
      <Tap x={256} y={1050} at={12.66} f={f} />
    </div>
  );
};
