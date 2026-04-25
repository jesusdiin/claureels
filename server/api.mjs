// API local del portal de Reels. Entrada del servidor: web/vite.config.ts la monta como middleware.
// La lógica vive en server/api/ (router, rutas), server/jobs/, server/views/ y server/helpers/.
export { apiMiddleware } from "./api/router.mjs";
