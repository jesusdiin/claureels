import type { Perfil } from "../../../src/template/perfil";
import { req } from "./http";

export type PerfilConId = Perfil & { id: string };

/** Endpoints de los perfiles de marca: listar, leer, guardar (crea si no existe) y subir el logo. */
export const perfilesApi = {
  perfiles: () => req<{ perfiles: PerfilConId[] }>("GET", "/api/perfiles"),
  perfil: (id: string) => req<PerfilConId>("GET", `/api/perfiles/${id}`),
  guardarPerfil: (id: string, perfil: Partial<Perfil>) => req<PerfilConId>("PUT", `/api/perfiles/${id}`, perfil),
  subirLogo: (id: string, dataUrl: string) => req<{ logo: string }>("POST", `/api/perfiles/${id}/logo`, { dataUrl }),
};
