import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useFonts } from "../fonts";
import { FONT } from "../theme";
import { marcaDe, type Marca } from "./perfil";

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
export const Portada: React.FC<{ portada: PortadaSpec; marca?: Marca }> = ({ portada, marca: m }) => {
  useFonts();
  const marca = m ?? marcaDe();
  const c = marca.colores;
  const titulo = portada.titulo.trim();
  return (
    <AbsoluteFill style={{ backgroundColor: c.fondoProfundo, fontFamily: FONT }}>
      <Img src={staticFile(portada.ilustracion)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {/* degradado: oscuro arriba (título) y suave abajo (logo) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${c.fondoProfundo}EE 0%, ${c.fondoProfundo}B3 22%, ${c.fondoProfundo}00 44%, ${c.fondoProfundo}00 82%, ${c.fondoProfundo}99 100%)`,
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
            color: c.textoClaro,
            fontWeight: 700,
            fontSize: tamanoTitulo(titulo),
            lineHeight: 1.06,
            letterSpacing: "-0.02em",
            textWrap: "balance",
            textShadow: `0 6px 28px ${c.fondoProfundo}CC, 0 2px 6px ${c.fondoProfundo}99`,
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
          backgroundColor: `${c.crema}F2`,
          boxShadow: `0 10px 30px ${c.fondoProfundo}66`,
        }}
      >
        <Img src={staticFile(marca.logo)} style={{ width: 230, display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};
