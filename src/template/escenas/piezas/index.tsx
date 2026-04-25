import { Base } from "./base";
import { Vaso } from "./vasos";
import { Cerebro, Grano, Hoja, Luna, Molecula } from "./ingredientes";
import { CappuccinoCapas, Capucha, ColdBrew, Hielo, Prensa, TazaCafe, Tetera } from "./bebidas";
import React from "react";

export * from "./base";
export * from "./vasos";
export * from "./ingredientes";
export * from "./bebidas";

// Piezas de la biblioteca: objetos dibujados en un cuadro de 400×400 (centro en 200,200).
// `t` son segundos desde que empieza la escena; las piezas se "construyen" al entrar.
// `k` identifica la instancia, para que los gradientes de dos piezas iguales no choquen.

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
