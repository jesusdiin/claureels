import { ROOT } from "./paths.mjs";
import { spawn } from "node:child_process";

/** Ejecuta un comando en la raíz del proyecto. Cada línea de salida llega a onLine. */
/** `env`: variables que se suman (o sustituyen) a las del proceso. */
export const correr = (cmd, args, { onLine = () => {}, env } = {}) =>
  new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd: ROOT, env: env ? { ...process.env, ...env } : process.env });
    let stdout = "";
    const emitir = (chunk) => String(chunk).split(/\r?\n|\r/).filter((l) => l.trim()).forEach(onLine);
    p.stdout.on("data", (d) => {
      stdout += d;
      emitir(d);
    });
    p.stderr.on("data", emitir);
    p.on("error", reject);
    p.on("close", (code) => resolve({ code, stdout }));
  });
