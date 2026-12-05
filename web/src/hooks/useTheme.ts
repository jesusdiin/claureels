import { useEffect, useState } from "react";

/** Preferencia de tema: sigue al sistema, o fija claro u oscuro. Se guarda en localStorage. */
export type Preferencia = "system" | "light" | "dark";

const CLAVE = "reels-tema";
const oscuroDelSistema = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

const leer = (): Preferencia => {
  const v = localStorage.getItem(CLAVE);
  return v === "light" || v === "dark" ? v : "system";
};

const aplicar = (p: Preferencia) => {
  const oscuro = p === "dark" || (p === "system" && oscuroDelSistema());
  document.documentElement.classList.toggle("dark", oscuro);
};

export const useTheme = () => {
  const [preferencia, setPreferencia] = useState<Preferencia>(leer);

  useEffect(() => {
    aplicar(preferencia);
    if (preferencia === "system") {
      // Sigue al sistema en vivo mientras la preferencia sea "system".
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const cambio = () => aplicar("system");
      mq.addEventListener("change", cambio);
      return () => mq.removeEventListener("change", cambio);
    }
  }, [preferencia]);

  const cambiar = (p: Preferencia) => {
    localStorage.setItem(CLAVE, p);
    setPreferencia(p);
  };

  return { preferencia, cambiar };
};
