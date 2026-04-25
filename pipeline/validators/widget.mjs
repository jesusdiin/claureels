import { WIDGET_TIPOS } from "../helpers/catalogo.mjs";
/** Un widget: { tipo: "pildora", texto } | { tipo: "medidor", etiqueta, de, a } | { tipo: "reloj", desde, hasta } */
export const validarWidget = (w, donde) => {
  if (!w) return [];
  if (!WIDGET_TIPOS.includes(w.tipo)) return [`${donde}: widget "${w.tipo}" no existe`];
  if (w.tipo === "pildora" && !w.texto) return [`${donde}: la píldora necesita texto`];
  if (w.tipo === "medidor" && !(w.etiqueta && w.de >= 0 && w.a >= 0 && w.de <= 1 && w.a <= 1)) return [`${donde}: el medidor necesita etiqueta y valores entre 0 y 1`];
  if (w.tipo === "reloj" && !(w.desde >= 0 && w.hasta >= 0 && w.desde < 24 && w.hasta < 24)) return [`${donde}: el reloj necesita horas entre 0 y 23`];
  return [];
};
