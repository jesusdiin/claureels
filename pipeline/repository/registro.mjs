import { PERFILES, REELS, REGISTRY } from "../utils/paths.mjs";
import { leerGuion, listarSlugs } from "./reels.mjs";
import fs from "node:fs";
import path from "node:path";

/**
 * Movimientos de un Reel: reels/<slug>/movimiento/NN.json (plan para los movimientos naturales) o NN.ts
 * (código, reels antiguos). Si existen los dos para la misma frase, gana el plan.
 */
export const movimientosDe = (slug) => {
  const dir = path.join(REELS, slug, "movimiento");
  if (!fs.existsSync(dir)) return [];
  const archivos = fs.readdirSync(dir).filter((f) => /^\d{2}\.(json|ts)$/.test(f));
  const planes = new Set(archivos.filter((f) => f.endsWith(".json")).map((f) => f.slice(0, 2)));
  return archivos.filter((f) => f.endsWith(".json") || !planes.has(f.slice(0, 2))).sort();
};

export const sincronizar = () => {
  const slugs = listarSlugs();
  const imports = [];
  const entradas = slugs.map((s, i) => {
    imports.push(`import json${i} from "../../reels/${s}/reel.json";`);
    const movs = movimientosDe(s).map((f, k) => {
      const id = `mov${i}_${k}`;
      if (f.endsWith(".json")) {
        imports.push(`import ${id} from "../../reels/${s}/movimiento/${f}";`);
        return `"${f.slice(0, 2)}": crearMovimiento(${id} as PlanMovimiento)`;
      }
      imports.push(`import ${id} from "../../reels/${s}/movimiento/${f.replace(/\.ts$/, "")}";`);
      return `"${f.slice(0, 2)}": ${id}`;
    });
    return `  { slug: ${JSON.stringify(s)}, json: json${i}, srt: ${JSON.stringify(leerGuion(s))}, movimientos: { ${movs.join(", ")} } },`;
  });
  // perfiles de marca: la plantilla toma de ahí colores y logo
  const ids = fs.existsSync(PERFILES) ? fs.readdirSync(PERFILES).filter((d) => fs.existsSync(path.join(PERFILES, d, "perfil.json"))).sort() : [];
  ids.forEach((id, k) => imports.push(`import perfil${k} from "../../perfiles/${id}/perfil.json";`));
  const perfiles = ids.map((id, k) => `  ${JSON.stringify(id)}: perfil${k} as Partial<Perfil>,`).join("\n");
  const contenido = `// GENERADO por \`node scripts/reel.mjs sync\`. No editar a mano.\nimport type { Movimiento } from "../template/escenas/movimiento";\nimport { crearMovimiento, type PlanMovimiento } from "../template/escenas/naturales";\nimport type { Perfil } from "../template/perfil";\n${imports.join("\n")}\n\nexport const reelSources: { slug: string; json: unknown; srt: string; movimientos: Record<string, Movimiento> }[] = [\n${entradas.join("\n")}\n];\n\nexport const perfiles: Record<string, Partial<Perfil>> = {\n${perfiles}\n};\n`;
  // solo se escribe si cambió: reescribirlo igual recarga el portal (Vite) a media edición
  if (!fs.existsSync(REGISTRY) || fs.readFileSync(REGISTRY, "utf8") !== contenido) fs.writeFileSync(REGISTRY, contenido);
  return slugs;
};
