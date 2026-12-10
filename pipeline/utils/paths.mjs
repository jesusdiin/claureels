import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const REELS = path.join(ROOT, "reels");
export const PERFILES = path.join(ROOT, "perfiles");
export const REGISTRY = path.join(ROOT, "src/reels/registry.gen.ts");
export const PROMPT = path.join(ROOT, "pipeline/prompts/prompt-guion.md");
export const FPS = 30; // debe coincidir con src/theme.ts
// ── ilustraciones por frase (SVG generado al usar la herramienta) ──────────────
// ── descripción detallada de la escena de cada frase ───────────────────────────
export const PROMPT_REGLAS_ESCENA = path.join(ROOT, "pipeline/prompts/prompt-reglas-escena.md");
export const PROMPT_ESCENAS = path.join(ROOT, "pipeline/prompts/prompt-escenas.md");
export const PROMPT_PORTADA = path.join(ROOT, "pipeline/prompts/prompt-portada.md");
export const PROMPT_ILUSTRAR = path.join(ROOT, "pipeline/prompts/prompt-ilustrar.md");
// ── movimiento por frase, escrito como código (reels/<slug>/movimiento/NN.ts) ──
export const PROMPT_MOVIMIENTO = path.join(ROOT, "pipeline/prompts/prompt-movimiento-codigo.md");
// plan de movimiento (JSON): qué hace el protagonista; el reposo natural lo pone la plantilla
export const PROMPT_MOVIMIENTO_PLAN = path.join(ROOT, "pipeline/prompts/prompt-movimiento.md");
