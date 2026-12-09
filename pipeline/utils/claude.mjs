import { correr } from "./proceso.mjs";

/**
 * Llamada a Claude Code en modo no interactivo, ligera: sin servidores MCP ni herramientas, sin guardar
 * la sesión y con un system prompt corto. El modelo y el esfuerzo dependen de la tarea y se pueden
 * cambiar en .env con REEL_MODELO_<TAREA> y REEL_ESFUERZO_<TAREA> (p. ej. REEL_MODELO_ILUSTRAR=opus).
 *
 * Medido con el prompt de guion de cafe-caro: modelo por defecto 149 s; sonnet con esfuerzo bajo 55 s.
 */
const POR_TAREA = {
  guion: { modelo: "sonnet", esfuerzo: "low", sistema: "Eres guionista de videos cortos. Respondes solo con el JSON que se te pide." },
  escenas: { modelo: "sonnet", esfuerzo: "low", sistema: "Eres director de arte. Respondes solo con el JSON que se te pide." },
  movimiento: { modelo: "sonnet", esfuerzo: "low", sistema: "Eres animador. Respondes solo con el JSON que se te pide." },
  portada: { modelo: "sonnet", esfuerzo: "low", sistema: "Eres director de arte de portadas para redes. Respondes solo con el JSON que se te pide." },
  ilustrar: { modelo: "", esfuerzo: "medium", sistema: "Eres ilustrador de vectores. Respondes solo con el SVG que se te pide." },
};

export const configDe = (tarea) => {
  const base = POR_TAREA[tarea] ?? { modelo: "", esfuerzo: "", sistema: "" };
  const env = (k) => process.env[`REEL_${k}_${tarea.toUpperCase()}`];
  return { ...base, modelo: env("MODELO") ?? base.modelo, esfuerzo: env("ESFUERZO") ?? base.esfuerzo };
};

/** Devuelve { code, stdout } como `correr`. */
export const pedirAClaude = (prompt, { tarea, onLine = () => {} } = {}) => {
  const { modelo, esfuerzo, sistema } = configDe(tarea);
  const args = ["-p", prompt, "--strict-mcp-config", "--tools", "", "--no-session-persistence"];
  if (sistema) args.push("--system-prompt", sistema);
  if (modelo) args.push("--model", modelo);
  if (esfuerzo) args.push("--effort", esfuerzo);
  return correr("claude", args, { onLine });
};
