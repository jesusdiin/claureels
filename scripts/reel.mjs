import { slugValido } from "../pipeline/helpers/nombres.mjs";
import { REELS } from "../pipeline/utils/paths.mjs";
import { crearReel, guardarGuion, guardarReel, leerReel } from "../pipeline/repository/reels.mjs";
import { generarGuion } from "../pipeline/services/guion.mjs";
import { perfilDe } from "../pipeline/repository/perfiles.mjs";
import { moverFrase, moverTodas } from "../pipeline/services/movimiento.mjs";
import { ilustrarFrase, ilustrarTodas } from "../pipeline/services/ilustracion.mjs";
import { describirEscenas } from "../pipeline/services/escenas.mjs";
import { voz } from "../pipeline/services/voz.mjs";
import { sincronizar } from "../pipeline/repository/registro.mjs";
import { render, still } from "../pipeline/services/render.mjs";
import { generarPortada } from "../pipeline/services/portada.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ── CLI ────────────────────────────────────────────────────────────────────────
export const cli = async (cmd, a, b) => {
  // "@n " marca el trabajo en paralelo (columnas del portal); en la terminal se muestra como [tn]
  const log = (l) => console.log(String(l).replace(/^@(\d+) /, "[t$1] "));
  const need = (slug) => {
    if (!slugValido(slug) || !fs.existsSync(path.join(REELS, slug, "reel.json"))) throw new Error(`No existe reels/${slug}/reel.json. Crea el Reel con: new ${slug}`);
    return slug;
  };
  switch (cmd) {
    case "new":
      crearReel(a, b ? { perfil: b } : {});
      return log(`✓ reels/${a}/ creado. Edita reel.json y guion.srt, o genera el guion con: guion ${a} "<idea>"`);
    case "guion": {
      need(a);
      log("… pidiendo el guion a Claude Code");
      const idea = leerReel(a).idea;
      if (!idea) throw new Error(`reels/${a}/reel.json no tiene "idea".`);
      const r = await generarGuion(idea, { onLine: log, excluir: a, perfil: perfilDe(a) });
      if (!r.ok) {
        const propuesta = path.join(REELS, a, "guion.propuesta.srt");
        fs.writeFileSync(propuesta, r.srt + "\n");
        throw new Error(`${r.errores.join("\n")}\nRevisa ${propuesta}; guion.srt no se tocó.`);
      }
      guardarGuion(a, r.srt);
      guardarReel(a, { ...leerReel(a), ...r.json, hookLabel: undefined });
      return log(`✓ "${r.titulo}": ${r.cues} frases → reels/${a}/guion.srt`);
    }
    case "mover": {
      need(a);
      if (b) return moverFrase(a, Number(b), { onLine: log }).then((r) => log(`✓ frase ${r.n}: ${r.acciones} acción(es) además de su reposo natural`));
      return moverTodas(a, { onLine: log }).then((r) => log(`✓ ${r.total} frases con movimiento`));
    }
    case "describir": {
      need(a);
      return describirEscenas(a, { n: b ? Number(b) : undefined, onLine: log }).then((r) => log(`✓ ${r.total} escena(s) descritas en reels/${a}/reel.json`));
    }
    case "ilustrar": {
      need(a);
      if (b) return ilustrarFrase(a, Number(b), { onLine: log }).then((r) => log(`✓ frase ${r.n}: ${r.titulo}`));
      return ilustrarTodas(a, { onLine: log }).then((r) => log(`✓ ${r.total} frases ilustradas en public/${a}/escenas/`));
    }
    case "voz": need(a); return voz(a, { onLine: log });
    case "sync": return log(`✓ registro: ${sincronizar().join(", ")}`);
    case "portada":
      need(a);
      return generarPortada(a, { onLine: log, soloTexto: b === "--texto" }).then((r) => log(`✓ portada${r.titulo ? ` "${r.titulo}"` : ""}: ${r.archivo}`));
    case "still": need(a); return still(a, b, { onLine: log });
    case "render": need(a); return render(a, { onLine: log });
    case "todo": need(a); await voz(a, { onLine: log }); return render(a, { onLine: log });
    default:
      log("Uso: node scripts/reel.mjs <new|guion|describir|ilustrar|mover|voz|sync|still|portada|render|todo> <slug> [...]");
      if (cmd) process.exitCode = 1;
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, a, b] = process.argv.slice(2);
  cli(cmd, a, b).catch((e) => {
    console.error(`✗ ${e.message}`);
    process.exitCode = 1;
  });
}
