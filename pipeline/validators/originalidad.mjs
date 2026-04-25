import { REELS, ROOT } from "../utils/paths.mjs";
import { listarSlugs } from "../repository/reels.mjs";
import { parseFrasesSrt } from "../helpers/srt.mjs";
import fs from "node:fs";
import path from "node:path";

/**
 * Interpreta la respuesta de Claude (JSON con frases, motivo y cierre).
 * Devuelve el guion en SRT y el diseño de reel.json. No escribe nada.
 */
/** Normaliza para comparar: minúsculas, sin acentos ni signos. */
export const normaliza = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

export const EJEMPLOS_PROMPT = JSON.parse(fs.readFileSync(path.join(ROOT, "pipeline/prompts/prompt-ejemplos.json"), "utf8")).map(normaliza);

/** Frases ya usadas en otros Reels (sin el propio). */
export const frasesDeOtrosReels = (excluir) =>
  listarSlugs()
    .filter((s) => s !== excluir && fs.existsSync(path.join(REELS, s, "guion.srt")))
    .flatMap((s) => parseFrasesSrt(fs.readFileSync(path.join(REELS, s, "guion.srt"), "utf8")));

/** Palabras que aparecen en casi cualquier guion; no cuentan para decidir si dos frases se parecen. */
export const GENERICAS = new Set(["muy","como","parece","pero","porque","hecho","dato","explicacion","historia","bebida","cuando","donde","tambien","entre","sobre","siempre","nunca","todo","todos","cada","esta","este","estos","estas","esa","ese","algo","aunque","solo","puede","pueden","tiene","tienen","hace","hacer","mismo","misma","tambien","quien","cual","desde"]);

/** Palabras de contenido: al menos 5 letras y no genéricas. */
export const palabrasClave = (n) => new Set(n.split(" ").filter((w) => w.length >= 5 && !GENERICAS.has(w)));

/**
 * Revisa originalidad. Devuelve { bloqueos, avisos }:
 * - bloqueo: la frase copia un ejemplo del prompt (prompt-ejemplos.json). No se puede usar.
 * - aviso: la frase se parece mucho a una frase de otro Reel (similitud Jaccard ≥ 0,5 en palabras clave). Se puede usar.
 */
export const revisarOriginalidad = (textos, excluir) => {
  const bloqueos = [];
  const avisos = [];
  const otras = frasesDeOtrosReels(excluir).map((t) => ({ texto: t, clave: palabrasClave(normaliza(t)) }));
  textos.forEach((t, i) => {
    const n = normaliza(t);
    if (!n) return;
    const ejemplo = EJEMPLOS_PROMPT.find((e) => n.includes(e));
    if (ejemplo) return bloqueos.push(`Frase ${i + 1}: copia un ejemplo del prompt ("${ejemplo}"). Escríbela desde la idea.`);
    const clave = palabrasClave(n);
    if (clave.size < 3) return;
    for (const o of otras) {
      if (o.clave.size < 3) continue;
      const comunes = [...clave].filter((w) => o.clave.has(w)).length;
      const union = new Set([...clave, ...o.clave]).size;
      if (comunes / union >= 0.5) {
        return avisos.push(`Frase ${i + 1}: se parece a una frase de otro Reel ("${o.texto.slice(0, 60)}…").`);
      }
    }
  });
  return { bloqueos, avisos };
};
