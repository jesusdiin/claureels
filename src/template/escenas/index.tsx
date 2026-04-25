import { EscenaProps } from "./base";
import { Barra, Detalle, MostradorColdBrew, Noche, Tueste } from "./cafe";
import { Amanecer, CocinaHielo, Laboratorio, MesaTe, Origen } from "./taller";
import React from "react";
import { NOMBRES_PIEZAS } from "./piezas";
// Escenarios de la marca. Cada uno tiene composición propia, cámara propia y forma propia de entrar
// el objeto héroe. Los elementos de apoyo se mueven durante toda la frase.
// t: segundos desde el inicio de la escena; dur: duración de la escena.

export const ESCENAS: Record<string, React.FC<EscenaProps>> = {
  barra: Barra,
  noche: Noche,
  detalle: Detalle,
  "mostrador-cold-brew": MostradorColdBrew,
  tueste: Tueste,
  amanecer: Amanecer,
  laboratorio: Laboratorio,
  "mesa-te": MesaTe,
  "cocina-hielo": CocinaHielo,
  origen: Origen,
};

export const ESCENA_NOMBRES = Object.keys(ESCENAS);
export { NOMBRES_PIEZAS };
