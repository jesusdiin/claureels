import { createContext, useContext } from "react";
import { marcaDe, type ColoresMarca, type Marca } from "./perfil";

/** Marca del reel (colores y logo del perfil). ReelTemplate y Portada la proveen; los overlays la leen. */
export const MarcaCtx = createContext<Marca>(marcaDe());

export const useMarca = (): Marca => useContext(MarcaCtx);
export const useColores = (): ColoresMarca => useContext(MarcaCtx).colores;
