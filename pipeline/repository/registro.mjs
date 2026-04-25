import { REELS, REGISTRY } from "../utils/paths.mjs";
import { leerGuion, listarSlugs } from "./reels.mjs";
import fs from "node:fs";
import path from "node:path";

/** Módulos de movimiento de un Reel: reels/<slug>/movimiento/NN.ts → { "NN": función }. */
export const movimientosDe = (slug) => {
  const dir = path.join(REELS, slug, "movimiento");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^\d{2}\.ts$/.test(f)).sort();
};

export const sincronizar = () => {
  const slugs = listarSlugs();
  const imports = [];
  const entradas = slugs.map((s, i) => {
    imports.push(`import json${i} from "../../reels/${s}/reel.json";`);
    const movs = movimientosDe(s).map((f, k) => {
      const id = `mov${i}_${k}`;
      imports.push(`import ${id} from "../../reels/${s}/movimiento/${f.replace(/\.ts$/, "")}";`);
      return `"${f.slice(0, 2)}": ${id}`;
    });
    return `  { slug: ${JSON.stringify(s)}, json: json${i}, srt: ${JSON.stringify(leerGuion(s))}, movimientos: { ${movs.join(", ")} } },`;
  });
  fs.writeFileSync(REGISTRY, `// GENERADO por \`node scripts/reel.mjs sync\`. No editar a mano.\nimport type { Movimiento } from "../template/escenas/movimiento";\n${imports.join("\n")}\n\nexport const reelSources: { slug: string; json: unknown; srt: string; movimientos: Record<string, Movimiento> }[] = [\n${entradas.join("\n")}\n];\n`);
  return slugs;
};
