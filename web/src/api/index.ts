import { jobsApi } from "./jobs";
import { reelsApi } from "./reels";
import { perfilesApi } from "./perfiles";

// Punto de entrada del cliente: `api.listar()`, `api.lanzar(...)`, `urlPublic(...)`, etc.
export const api = { ...reelsApi, ...jobsApi, ...perfilesApi };
export { urlEventos } from "./jobs";
export { urlOut, urlPublic } from "./urls";
export type { Detalle, Etapa, Propuesta, Resumen, VozEstado } from "./types";
export type { PerfilConId } from "./perfiles";
