/** Salida de render y capturas que sirve el servidor desde out/. */
export const urlOut = (archivo: string) => `/api/out/${archivo}`;
/** Archivos de public/ (voz, grabaciones) servidos por Vite. */
export const urlPublic = (ruta: string) => `/${ruta}`;
