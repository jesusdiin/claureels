import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useFonts } from "../fonts";
import { C, FONT } from "../theme";

export type PortadaSpec = { titulo: string; ilustracion: string };

/** Tamaño del título según su largo: corto y enorme, o largo y un poco menor, siempre en 2–3 líneas. */
const tamanoTitulo = (t: string) => {
  const n = t.length;
  return n <= 14 ? 150 : n <= 24 ? 132 : n <= 34 ? 116 : 104;
};

/**
 * Portada del Reel (miniatura 1080×1920): la ilustración de portada a pantalla completa, el título arriba
 * sobre un degradado que asegura la lectura, y el logo en una pastilla crema abajo (el logo es oscuro).
 */
export const Portada: React.FC<{ portada: PortadaSpec }> = ({ portada }) => {
  useFonts();
  const titulo = portada.titulo.trim();
  return (
    <AbsoluteFill style={{ backgroundColor: C.wallDeep, fontFamily: FONT }}>
      <Img src={staticFile(portada.ilustracion)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {/* degradado: oscuro arriba (título) y suave abajo (logo) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${C.wallDeep}EE 0%, ${C.wallDeep}B3 22%, ${C.wallDeep}00 44%, ${C.wallDeep}00 82%, ${C.wallDeep}99 100%)`,
        }}
      />
      {titulo && (
        <div
          style={{
            position: "absolute",
            top: 170,
            left: 80,
            right: 80,
            textAlign: "center",
            color: C.creamText,
            fontWeight: 700,
            fontSize: tamanoTitulo(titulo),
            lineHeight: 1.06,
            letterSpacing: "-0.02em",
            textWrap: "balance",
            textShadow: `0 6px 28px ${C.wallDeep}CC, 0 2px 6px ${C.wallDeep}99`,
          }}
        >
          {titulo}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "22px 40px 18px",
          borderRadius: 36,
          backgroundColor: `${C.cream}F2`,
          boxShadow: `0 10px 30px ${C.wallDeep}66`,
        }}
      >
        <Img src={staticFile("brand/logo.png")} style={{ width: 230, display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};
