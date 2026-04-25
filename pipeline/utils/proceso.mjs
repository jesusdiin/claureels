import { ROOT } from "./paths.mjs";
import { spawn } from "node:child_process";

/** Ejecuta un comando en la raíz del proyecto. Cada línea de salida llega a onLine. */
export const correr = (cmd, args, { onLine = () => {} } = {}) =>
  new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd: ROOT, env: process.env });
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
