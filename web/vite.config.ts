import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-expect-error módulo JS sin tipos
import { apiMiddleware } from "../server/api.mjs";
// @ts-expect-error módulo JS sin tipos
import { sincronizar } from "../pipeline/index.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

// La API local vive dentro del servidor de Vite: un solo comando (npm run web).
const reelsApi = (): Plugin => ({
  name: "reels-api",
  configureServer(server) {
    sincronizar(); // registro al día con los guiones de reels/
    server.middlewares.use(apiMiddleware);
  },
});

export default defineConfig({
  root: here,
  // public/ del proyecto: audio, voz, grabaciones y logotipo que usa el Reel (Remotion staticFile)
  publicDir: path.resolve(here, "../public"),
  plugins: [react(), tailwindcss(), reelsApi()],
  server: { port: 5173, fs: { allow: [path.resolve(here, "..")] } },
});
