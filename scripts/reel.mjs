// Lógica del pipeline de Reels. La usan la CLI (este mismo archivo) y el portal web (server/api.mjs).
// Cada Reel es una carpeta reels/<slug>/ con reel.json (diseño y tiempos) y guion.srt (texto).
//
//   node scripts/reel.mjs new <slug>              crea la carpeta con una plantilla
//   node scripts/reel.mjs guion <slug> "<idea>"   genera guion.srt con Claude Code (claude -p) y lo valida
//   node scripts/reel.mjs voz <slug>              genera public/<slug>/voz.mp3 desde guion.srt (ElevenLabs)
//   node scripts/reel.mjs sync                    regenera src/reels/registry.gen.ts
//   node scripts/reel.mjs still <slug> <seg>      exporta un fotograma PNG en out/
//   node scripts/reel.mjs render <slug>           render MP4 → out/boba-reel-<slug>.mp4
//   node scripts/reel.mjs todo <slug>             voz + render
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import vm from "node:vm";
import * as esbuild from "esbuild";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const REELS = path.join(ROOT, "reels");
const REGISTRY = path.join(ROOT, "src/reels/registry.gen.ts");
const PROMPT = path.join(ROOT, "scripts/prompt-guion.md");
const FPS = 30; // debe coincidir con src/theme.ts
// Pantallas maqueta registradas en src/template/reelSpec.ts (SCREENS)
export const PANTALLAS_MAQUETA = ["corte-de-caja"];
// Motivos ilustrados (espejo de MOTIVOS en src/template/motivos/index.tsx) y escenas válidas
const CATALOGO = JSON.parse(fs.readFileSync(path.join(ROOT, "src/template/motivos/catalogo.json"), "utf8"));
/** Escenas completas: lo que Claude elige para cada frase del guion nuevo. */
export const ESCENA_NAMES = CATALOGO.escenas;
/** Iconos sueltos (Reels antiguos) y escenas: todo lo que el render sabe dibujar. */
export const MOTIVO_NAMES = [...ESCENA_NAMES, ...CATALOGO.motivos];
/** Piezas que puede llevar una escena de la marca, y tipos de widget de dato. */
export const OBJETO_NAMES = CATALOGO.objetos;
export const WIDGET_TIPOS = CATALOGO.widgets;

// Reglas de tono (contenido orgánico, sin venta) y de variedad (cada frase se ve distinta).
const PALABRAS_PROHIBIDAS = /\b(nosotros|nosotras|nuestr[oa]s?|te invitamos|pide|pidan|pedir|ven a|vengan|compr[ae]r?|descarg[ae]r?|ofert[ae]s?|promoci[oó]n(es)?|ordena[r]?)\b/i;

/** Devuelve un error por cada texto que suena a venta. */
export const revisarTono = (textos) =>
  textos.flatMap((t, i) => {
    const m = String(t ?? "").match(PALABRAS_PROHIBIDAS);
    return m ? [`Frase ${i + 1}: usa "${m[0]}". El guion es educativo, sin venta (escribe "el cold brew", no "nuestro cold brew").`] : [];
  });

/** items: [{ motivo, objeto }] en orden. Solo aplica a escenas de la marca. */
export const revisarVariedad = (items) => {
  const errores = [];
  const esEscena = (m) => ESCENA_NAMES.includes(m);
  items.forEach((it, i) => {
    const previo = items[i - 1];
    if (previo && esEscena(it.motivo) && previo.motivo === it.motivo && previo.objeto === it.objeto)
      errores.push(`Frases ${i} y ${i + 1}: la misma escena y objeto seguidos (${it.motivo}/${it.objeto ?? "-"}). Cambia una.`);
  });
  const propias = items.filter((it) => esEscena(it.motivo));
  const conteo = {};
  propias.forEach((it) => (conteo[it.motivo] = (conteo[it.motivo] ?? 0) + 1));
  for (const [e, n] of Object.entries(conteo)) if (n > 2) errores.push(`La escena "${e}" aparece ${n} veces; máximo 2 por video.`);
  const minimo = Math.ceil(propias.length * 0.6);
  if (propias.length >= 6 && Object.keys(conteo).length < minimo)
    errores.push(`Solo ${Object.keys(conteo).length} escenas distintas; con ${propias.length} frases hacen falta al menos ${minimo}.`);
  return errores;
};

/** Un widget: { tipo: "pildora", texto } | { tipo: "medidor", etiqueta, de, a } | { tipo: "reloj", desde, hasta } */
const validarWidget = (w, donde) => {
  if (!w) return [];
  if (!WIDGET_TIPOS.includes(w.tipo)) return [`${donde}: widget "${w.tipo}" no existe`];
  if (w.tipo === "pildora" && !w.texto) return [`${donde}: la píldora necesita texto`];
  if (w.tipo === "medidor" && !(w.etiqueta && w.de >= 0 && w.a >= 0 && w.de <= 1 && w.a <= 1)) return [`${donde}: el medidor necesita etiqueta y valores entre 0 y 1`];
  if (w.tipo === "reloj" && !(w.desde >= 0 && w.hasta >= 0 && w.desde < 24 && w.hasta < 24)) return [`${donde}: el reloj necesita horas entre 0 y 23`];
  return [];
};
const ESCENAS = ["cafe", "motivos", "ninguna"];

export const pascal = (slug) => slug.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
export const slugValido = (slug) => /^[a-z0-9-]+$/.test(slug ?? "");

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

// ── guion.srt ──────────────────────────────────────────────────────────────────
const toSec = (t) => {
  const m = t.trim().match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  if (!m) return NaN;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
};

export const validarSrt = (srt) => {
  const errores = [];
  const bloques = srt.replace(/\r/g, "").trim().split(/\n\s*\n/);
  const cues = [];
  bloques.forEach((b, i) => {
    const l = b.split("\n");
    const ti = l.findIndex((x) => x.includes("-->"));
    if (ti < 0) return errores.push(`Bloque ${i + 1}: falta la línea de tiempo "hh:mm:ss,mmm --> hh:mm:ss,mmm"`);
    const [a, z] = l[ti].split("-->");
    const start = toSec(a), end = toSec(z);
    if (Number.isNaN(start) || Number.isNaN(end)) errores.push(`Bloque ${i + 1}: formato de tiempo inválido`);
    else if (end <= start) errores.push(`Frase ${i + 1}: termina antes de empezar`);
    if (!l.slice(ti + 1).join(" ").trim()) errores.push(`Frase ${i + 1}: sin texto`);
    cues.push({ start, end, text: l.slice(ti + 1).join(" ").trim() });
  });
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].start < cues[i - 1].end) errores.push(`Frase ${i + 1} empieza antes de que termine la ${i}`);
  }
  if (cues.length < 4 || cues.length > 10) errores.push(`Tiene ${cues.length} frases; deben ser entre 4 y 10`);
  const fin = cues.length ? cues[cues.length - 1].end : 0;
  if (fin > 41) errores.push(`Dura ${fin.toFixed(1)} s; un Reel debe quedar por debajo de 41 s`);
  errores.push(...revisarTono(cues.map((c) => c.text)));
  return { ok: errores.length === 0, errores, cues: cues.length };
};

/** Valida reel.json contra el número de frases del guion (referencias { cue } dentro de rango). */
export const validarReel = (json, nFrases) => {
  const errores = [];
  const tiempo = (campo, t) => {
    if (typeof t === "number") return;
    if (!t || typeof t !== "object" || !Number.isInteger(t.cue)) return errores.push(`${campo}: usa un número o { "cue": n, "offset": s }`);
    if (t.cue < 1 || t.cue > nFrases) errores.push(`${campo}: la frase ${t.cue} no existe (el guion tiene ${nFrases})`);
  };
  ["phoneIn", "statAt", "endAt"].forEach((c) => tiempo(c, json[c]));
  if (json.escena !== undefined && !ESCENAS.includes(json.escena)) errores.push(`escena "${json.escena}" no existe (opciones: ${ESCENAS.join(", ")})`);
  errores.push(...revisarVariedad((json.motivos ?? []).map((m) => ({ motivo: m.motivo, objeto: m.objeto }))));
  (json.motivos ?? []).forEach((m, i) => {
    if (!Number.isInteger(m.cue) || m.cue < 1 || m.cue > nFrases) errores.push(`motivos[${i}]: la frase ${m.cue} no existe (el guion tiene ${nFrases})`);
    if (!MOTIVO_NAMES.includes(m.motivo)) errores.push(`motivos[${i}]: "${m.motivo}" no existe (opciones: ${MOTIVO_NAMES.join(", ")})`);
    if (m.objeto && !OBJETO_NAMES.includes(m.objeto)) errores.push(`motivos[${i}]: el objeto "${m.objeto}" no existe`);
    errores.push(...validarWidget(m.widget, `motivos[${i}]`));
  });
  (json.labels ?? []).forEach((l, i) => {
    tiempo(`labels[${i}].at`, l.at);
    if (!(l.dur > 0)) errores.push(`labels[${i}].dur debe ser mayor que 0`);
    if (!l.text) errores.push(`labels[${i}].text está vacío`);
  });
  const r = json.recording;
  if (r?.kind === "video") {
    if (!r.src || !(r.durationFrames > 0)) errores.push("recording: falta src o durationFrames");
  } else if (r?.kind === "mock") {
    if (!PANTALLAS_MAQUETA.includes(r.screen)) errores.push(`recording.screen "${r.screen}" no existe (opciones: ${PANTALLAS_MAQUETA.join(", ")})`);
  } else if (r?.kind === "card" || r?.kind === "none") {
    // sin parámetros: la tarjeta sale de stat y labels; "none" no muestra teléfono
  } else errores.push('recording.kind debe ser "card", "none", "mock" o "video"');
  for (const c of ["stat", "endCard", "music"]) if (!json[c]) errores.push(`falta "${c}"`);
  if (json.escena === undefined || json.escena === "motivos") {
    // escena de motivos: nada más que validar (los motivos ya se revisaron arriba)
  }
  return errores;
};

// ── lectura y escritura de Reels ───────────────────────────────────────────────
export const listarSlugs = () =>
  fs
    .readdirSync(REELS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(REELS, d.name, "reel.json")))
    .map((d) => d.name)
    .sort();

export const leerReel = (slug) => JSON.parse(fs.readFileSync(path.join(REELS, slug, "reel.json"), "utf8"));
export const leerGuion = (slug) => fs.readFileSync(path.join(REELS, slug, "guion.srt"), "utf8");
const hashGuion = (slug) => createHash("sha256").update(leerGuion(slug)).digest("hex");

/** Estado de la voz: none = no existe; ok = generada del guion actual; stale = el guion cambió después; unknown = sin registro */
export const estadoVoz = (slug) => {
  if (!fs.existsSync(path.join(ROOT, "public", slug, "voz.mp3"))) return "none";
  const meta = path.join(ROOT, "public", slug, "voz.meta.json");
  if (!fs.existsSync(meta)) return "unknown";
  return JSON.parse(fs.readFileSync(meta, "utf8")).srtHash === hashGuion(slug) ? "ok" : "stale";
};

/** Módulos de movimiento de un Reel: reels/<slug>/movimiento/NN.ts → { "NN": función }. */
const movimientosDe = (slug) => {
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

export const crearReel = (slug) => {
  if (!slugValido(slug)) throw new Error("Usa un slug en minúsculas con guiones, p. ej. cafe-helado");
  const dir = path.join(REELS, slug);
  if (fs.existsSync(dir)) throw new Error(`Ya existe reels/${slug}/`);
  fs.mkdirSync(dir, { recursive: true });
  guardarReel(slug, {
    queue: 9,
    phoneIn: { cue: 1, offset: 1.5 },
    statAt: { cue: 5, offset: 0 },
    endAt: { cue: 5, offset: 4 },
    labels: [],
    escena: "motivos",
    motivos: [],
    recording: { kind: "none" },
    stat: { value: "", unit: "", caption: "" },
    endCard: { tagline: "", cta: "", fine: "", logo: false },
    music: { src: "audio/musica-suave.wav", volume: 0.5 },
  });
  fs.writeFileSync(path.join(dir, "guion.srt"), "1\n00:00:00,200 --> 00:00:02,500\nPrimera frase.\n\n2\n00:00:02,700 --> 00:00:05,000\nSegunda frase.\n");
  sincronizar();
};

/** Guarda reel.json. Lanza error si las referencias no cuadran con el guion. */
export const guardarReel = (slug, json) => {
  const dir = path.join(REELS, slug);
  if (fs.existsSync(path.join(dir, "guion.srt"))) {
    const errores = validarReel(json, validarSrt(leerGuion(slug)).cues);
    if (errores.length) throw new Error(errores.join("\n"));
  }
  fs.writeFileSync(path.join(dir, "reel.json"), JSON.stringify(json, null, 2) + "\n");
};

/** Guarda guion.srt (con copia de seguridad) y regenera el registro. Lanza error si no es válido. */
export const guardarGuion = (slug, srt) => {
  const v = validarSrt(srt);
  if (!v.ok) throw new Error(v.errores.join("\n"));
  const dir = path.join(REELS, slug);
  const destino = path.join(dir, "guion.srt");
  if (fs.existsSync(destino)) fs.copyFileSync(destino, path.join(dir, "guion.anterior.srt"));
  fs.writeFileSync(destino, srt.replace(/\r/g, "").trim() + "\n");
  sincronizar();
  return v;
};

// ── etapas del pipeline ────────────────────────────────────────────────────────
const srtTime = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Interpreta la respuesta de Claude (JSON con frases, motivo y cierre).
 * Devuelve el guion en SRT y el diseño de reel.json. No escribe nada.
 */
/** Normaliza para comparar: minúsculas, sin acentos ni signos. */
const normaliza = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

const EJEMPLOS_PROMPT = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/prompt-ejemplos.json"), "utf8")).map(normaliza);

/** Frases ya usadas en otros Reels (sin el propio). */
const frasesDeOtrosReels = (excluir) =>
  listarSlugs()
    .filter((s) => s !== excluir && fs.existsSync(path.join(REELS, s, "guion.srt")))
    .flatMap((s) => parseFrasesSrt(fs.readFileSync(path.join(REELS, s, "guion.srt"), "utf8")));

const parseFrasesSrt = (srt) =>
  srt.replace(/\r/g, "").trim().split(/\n\s*\n/).map((b) => {
    const l = b.split("\n");
    const ti = l.findIndex((x) => x.includes("-->"));
    return ti < 0 ? "" : l.slice(ti + 1).join(" ").trim();
  }).filter(Boolean);

/** Palabras que aparecen en casi cualquier guion; no cuentan para decidir si dos frases se parecen. */
const GENERICAS = new Set(["muy","como","parece","pero","porque","hecho","dato","explicacion","historia","bebida","cuando","donde","tambien","entre","sobre","siempre","nunca","todo","todos","cada","esta","este","estos","estas","esa","ese","algo","aunque","solo","puede","pueden","tiene","tienen","hace","hacer","mismo","misma","tambien","quien","cual","desde"]);

/** Palabras de contenido: al menos 5 letras y no genéricas. */
const palabrasClave = (n) => new Set(n.split(" ").filter((w) => w.length >= 5 && !GENERICAS.has(w)));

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

export const interpretarGuion = (texto, { excluir } = {}) => {
  const ini = texto.indexOf("{"), fin = texto.lastIndexOf("}");
  let datos;
  try {
    datos = JSON.parse(texto.slice(ini, fin + 1));
  } catch {
    return { ok: false, errores: ["La respuesta de Claude no es JSON válido"], avisos: [], srt: texto.trim(), cues: 0, titulo: "", frases: [], json: null };
  }
  const errores = [];
  const frases = Array.isArray(datos.frases) ? datos.frases : [];
  if (frases.length < 8 || frases.length > 10) errores.push(`Tiene ${frases.length} frases; deben ser entre 8 y 10`);
  frases.forEach((f, i) => {
    if (!f?.texto?.trim()) errores.push(`Frase ${i + 1}: sin texto`);
    if (!(f?.segundos >= 2 && f?.segundos <= 5.5)) errores.push(`Frase ${i + 1}: segundos debe estar entre 2 y 5.5`);
    if (!MOTIVO_NAMES.includes(f?.motivo)) errores.push(`Frase ${i + 1}: la escena "${f?.motivo}" no existe`);
    if (f?.objeto && !OBJETO_NAMES.includes(f.objeto)) errores.push(`Frase ${i + 1}: el objeto "${f.objeto}" no existe`);
    errores.push(...validarWidget(f?.widget, `Frase ${i + 1}`));
  });
  // tiempos: cada frase dura lo que dice Claude, con 0,2 s de pausa entre frases
  let t = 0.2;
  const cues = frases.map((f) => {
    const start = r2(t);
    const end = r2(t + Number(f?.segundos ?? 0));
    t = end + 0.2;
    return { start, end, text: String(f?.texto ?? "").trim() };
  });
  const total = cues.length ? cues[cues.length - 1].end : 0;
  if (total < 30 || total > 40) errores.push(`Dura ${total.toFixed(1)} s con las pausas; debe quedar entre 30 y 40 s`);
  errores.push(...revisarTono([datos.titulo, ...frases.map((f) => f?.texto)]));
  const orig = revisarOriginalidad(frases.map((f) => f?.texto), excluir);
  errores.push(...orig.bloqueos);
  errores.push(...revisarVariedad(frases.map((f) => ({ motivo: f?.motivo, objeto: f?.objeto }))));

  const srt = cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n");
  const ultima = cues[cues.length - 1];
  const json = {
    escena: "motivos",
    motivos: frases.map((f, i) => ({ cue: i + 1, motivo: f?.motivo, objeto: f?.objeto, widget: f?.widget, descripcion: f?.descripcion ?? "" })),
    recording: { kind: "none" },
    phoneIn: { cue: 1, offset: 0 },
    statAt: { cue: cues.length, offset: 0 },
    endAt: { cue: cues.length, offset: r2(ultima.end - ultima.start) + 0.4 },
    labels: [],
    stat: { value: "", unit: "", caption: "" },
    endCard: { tagline: "", cta: "", fine: "", logo: false },
    music: { src: "audio/musica-suave.wav", volume: 0.5 },
  };
  return {
    ok: errores.length === 0,
    errores,
    avisos: orig.avisos,
    srt,
    cues: cues.length,
    titulo: datos.titulo ?? "",
    frases: cues.map((c, i) => ({ texto: c.text, segundos: r2(c.end - c.start), motivo: frases[i]?.motivo, objeto: frases[i]?.objeto, widget: frases[i]?.widget, descripcion: frases[i]?.descripcion ?? "" })),
    json,
  };
};

// ── ilustraciones por frase (SVG generado al usar la herramienta) ──────────────
const PROMPT_ILUSTRAR = path.join(ROOT, "scripts/prompt-ilustrar.md");
const PROHIBIDO_SVG = /<script|<foreignObject|<image\b|<iframe|@import|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?!#)/i;
const TAG_SVG = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[^\s=\/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;

/** Saca el <svg>…</svg> de la respuesta de Claude (puede venir con texto alrededor). */
export const extraerSvg = (texto) => {
  const m = String(texto ?? "").match(/<svg[\s\S]*<\/svg>/i);
  return m ? m[0] : null;
};

/** Revisa que el SVG sea seguro, bien formado y con detalle. Devuelve la lista de errores. */
export const TIPOS_OBJETO = ["animal", "persona", "planta", "objeto", "luz", "fondo", "fx"];

export const revisarSvg = (svg) => {
  if (!svg) return ["La respuesta no contiene un <svg>"];
  const errores = [];
  if (Buffer.byteLength(svg, "utf8") > 300 * 1024) errores.push("El SVG pesa más de 300 KB");
  if (!/viewBox="0 0 1080 1920"/.test(svg)) errores.push('El SVG debe tener viewBox="0 0 1080 1920" (vertical, a pantalla completa)');
  const prohibido = svg.match(PROHIBIDO_SVG);
  if (prohibido) errores.push(`El SVG usa algo no permitido: ${prohibido[0].trim()}`);
  const formas = (svg.match(/<(path|circle|rect|ellipse|polygon|polyline|line)\b/g) ?? []).length;
  // objetos nombrados: el guion de movimiento apunta a ellos por id
  const objetos = [...svg.matchAll(/<g\b[^>]*\bid="(obj-[a-z0-9-]+)"/g)].map((m) => m[1]);
  if (objetos.length < 1) errores.push('Falta nombrar los objetos: cada figura necesita un grupo con id="obj-<nombre>"');
  if (new Set(objetos).size !== objetos.length) errores.push("Hay ids obj- repetidos");
  // movimiento: al menos 3 grupos animados, y alguno que no sea solo pulsar (si no, no se nota)
  // tipo de cada objeto: decide cómo se mueve (ver prompt-movimiento-codigo.md)
  for (const m of svg.matchAll(/<g\b[^>]*\bid="obj-[a-z0-9-]+"[^>]*>/g)) {
    const tipo = /\bdata-tipo="([a-z]+)"/.exec(m[0])?.[1];
    if (!tipo) errores.push(`${m[0].match(/id="([^"]+)"/)[1]} no tiene data-tipo`);
    else if (!TIPOS_OBJETO.includes(tipo)) errores.push(`${m[0].match(/id="([^"]+)"/)[1]}: data-tipo "${tipo}" no existe (usa ${TIPOS_OBJETO.join(", ")})`);
  }
  if (formas < 25) errores.push(`Muy simple: ${formas} formas; pide al menos 25`);
  // etiquetas balanceadas (sin parser XML: basta para detectar un SVG truncado o mal cerrado)
  const pila = [];
  for (const t of svg.matchAll(TAG_SVG)) {
    if (!t[2]) continue; // comentario, declaración o proceso
    const [, cierre, nombre, , autocierre] = t;
    if (autocierre) continue;
    if (!cierre) pila.push(nombre);
    else if (pila.pop() !== nombre) return [...errores, `Etiqueta mal cerrada cerca de </${nombre}>`];
  }
  if (pila.length) errores.push(`Etiquetas sin cerrar: ${pila.slice(0, 3).join(", ")}`);
  return errores;
};

/** Aviso (no bloquea): la ilustración debería mostrar al menos una palabra clave de la frase en su <title>. */
export const revisarPertinencia = (frase, svg) => {
  const claves = [...palabrasClave(normaliza(frase))];
  if (!claves.length) return [];
  const titulos = [...svg.matchAll(/<title>([\s\S]*?)<\/title>|aria-label="([^"]*)"/gi)].map((m) => normaliza(m[1] ?? m[2] ?? "")).join(" ");
  const ok = claves.some((w) => titulos.includes(w.slice(0, 5)));
  return ok ? [] : [`La ilustración no declara lo que dice la frase (${claves.slice(0, 4).join(", ")}). Revisa el <title>.`];
};

const tituloSvg = (svg) => (svg.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();

const guardarIlustracion = (slug, n, svg) => {
  const nn = String(n).padStart(2, "0");
  const dir = path.join(ROOT, "public", slug, "escenas");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${nn}.svg`), svg + "\n");
  const reel = leerReel(slug);
  const ilustracion = `${slug}/escenas/${nn}.svg`;
  const motivos = (reel.motivos ?? []).slice();
  const i = motivos.findIndex((m) => m.cue === n);
  const titulo = tituloSvg(svg);
  if (i >= 0) motivos[i] = { ...motivos[i], ilustracion, descripcion: titulo || motivos[i].descripcion };
  else motivos.push({ cue: n, motivo: "origen", ilustracion, descripcion: titulo });
  guardarReel(slug, { ...reel, motivos: motivos.sort((a, b) => a.cue - b.cue) });
};

/** Genera el SVG de la frase n (1-based) con Claude Code y lo guarda. Reintenta una vez si no pasa las revisiones. */
export const ilustrarFrase = async (slug, n, { onLine = () => {} } = {}) => {
  const frase = parseFrasesSrt(leerGuion(slug))[n - 1];
  if (!frase) throw new Error(`El guion no tiene la frase ${n}`);
  const idea = leerReel(slug).idea ?? "";
  const plantilla = fs.readFileSync(PROMPT_ILUSTRAR, "utf8").replace("{{FRASE}}", frase).replace("{{IDEA}}", idea).replace("{{NUMERO}}", String(n));
  let errores = [];
  for (let intento = 1; intento <= 3; intento++) {
    const { code, stdout } = await correr("claude", ["-p", plantilla], { onLine });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const svg = extraerSvg(stdout);
    errores = revisarSvg(svg);
    if (!errores.length) {
      // pertinencia: solo aviso (las frases abstractas no tienen un sustantivo que dibujar)
      const avisos = revisarPertinencia(frase, svg);
      if (avisos.length) onLine(`⚠ frase ${n}: ${avisos.join("; ")}`);
      guardarIlustracion(slug, n, svg);
      // el movimiento va con la ilustración: cada imagen nueva ya trae su movimiento
      let movimiento = "ok";
      try {
        await moverFrase(slug, n, { onLine });
      } catch (e) {
        movimiento = e.message;
        onLine(`⚠ frase ${n}: sin movimiento: ${e.message.split("\n")[0]}`);
      }
      return { n, descripcion: tituloSvg(svg), movimiento };
    }
    onLine(`… frase ${n}, intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudo ilustrar la frase ${n}:\n${errores.join("\n")}`);
};

/** Ilustra todas las frases del guion, una por una. */
/** Cuántas frases se generan a la vez en una tanda. Por defecto 3; cámbialo con REEL_PARALELO. */
const PARALELO = Math.max(1, Number(process.env.REEL_PARALELO) || 3);

/** Ejecuta fn sobre cada item con como máximo `limite` trabajos a la vez. */
const enParalelo = async (items, limite, fn) => {
  let siguiente = 0;
  const trabajador = async () => {
    while (siguiente < items.length) {
      const item = items[siguiente++];
      await fn(item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limite, items.length) }, trabajador));
};

export const ilustrarTodas = async (slug, { onLine = () => {} } = {}) => {
  const total = parseFrasesSrt(leerGuion(slug)).length;
  const fallos = [];
  const numeros = Array.from({ length: total }, (_, k) => k + 1);
  // cada frase escribe su propio SVG; guardarIlustracion actualiza reel.json de forma síncrona, así que no se pisan
  await enParalelo(numeros, PARALELO, async (n) => {
    try {
      await ilustrarFrase(slug, n, { onLine: (l) => onLine(`[${n}] ${l}`) });
      onLine(`✓ frase ${n} de ${total}`);
    } catch (e) {
      fallos.push(e.message);
      onLine(`✗ frase ${n}: ${e.message}`);
    }
  });
  if (fallos.length) throw new Error(`${fallos.length} frase(s) sin ilustración`);
  return { total };
};

// ── movimiento por frase, escrito como código (reels/<slug>/movimiento/NN.ts) ──
const PROMPT_MOVIMIENTO = path.join(ROOT, "scripts/prompt-movimiento-codigo.md");
const dirMovimiento = (slug) => path.join(REELS, slug, "movimiento");

/** Frases con su inicio y fin en segundos, leídas del guion guardado. */
const cuesDe = (slug) =>
  leerGuion(slug)
    .replace(/\r/g, "")
    .trim()
    .split(/\n\s*\n/)
    .map((b) => {
      const l = b.split("\n");
      const ti = l.findIndex((x) => x.includes("-->"));
      if (ti < 0) return null;
      const [ini, fin] = l[ti].split("-->").map((x) => {
        const [hms, ms] = x.trim().split(",");
        const [h, m, sg] = hms.split(":").map(Number);
        return h * 3600 + m * 60 + sg + Number(ms) / 1000;
      });
      return { start: ini, end: fin, text: l.slice(ti + 1).join(" ").trim() };
    })
    .filter(Boolean);

/** Número del SVG de la frase n: el que dice su motivo en reel.json (el que usa la composición). Si no hay motivo, el mismo número. */
export const svgDeFrase = (slug, n) => {
  const m = (leerReel(slug).motivos ?? []).find((x) => x.cue === n);
  return m?.ilustracion?.match(/escenas\/(\d+)\.svg$/)?.[1] ?? String(n).padStart(2, "0");
};

/** Ids de objetos nombrados (obj-…) en el SVG de la frase n. */
const idsDe = (slug, n) => {
  const svg = fs.readFileSync(path.join(ROOT, "public", slug, "escenas", `${svgDeFrase(slug, n)}.svg`), "utf8");
  return [...svg.matchAll(/<g\b[^>]*\bid="(obj-[a-z0-9-]+)"/g)].map((m) => m[1]);
};

/** Quita la cerca de markdown si el modelo la puso. */
const sinCercas = (texto) => texto.trim().replace(/^```[a-zA-Z]*\s*\n?/, "").replace(/\n?```$/, "").trim();

/** Tipo de cada objeto (obj-…) en el SVG de la frase n: { "obj-cabra-1": "animal", … }. */
const tiposDe = (slug, n) => {
  const svg = fs.readFileSync(path.join(ROOT, "public", slug, "escenas", `${svgDeFrase(slug, n)}.svg`), "utf8");
  const tipos = {};
  for (const m of svg.matchAll(/<g\b[^>]*\bid="(obj-[a-z0-9-]+)"[^>]*>/g)) tipos[m[1]] = /\bdata-tipo="([a-z]+)"/.exec(m[0])?.[1];
  return tipos;
};

/**
 * Revisa el código de movimiento de una frase: compila, no usa nada fuera de Math, exporta la función,
 * solo mueve ids que existen y, según el tipo de cada objeto, se mueve de forma natural
 * (fondo y escena no se desplazan de lado; las plantas no se trasladan; las luces no se mueven;
 * animales y personas tienen que moverse).
 */
export const revisarMovimientoCodigo = (codigo, ids, duracion, tipos = {}) => {
  const prohibido = /\b(import|require|eval|Function|fetch|window|document|globalThis|process|XMLHttpRequest|setTimeout|setInterval|constructor|__proto__)\b/.exec(codigo);
  if (prohibido) return [`usa "${prohibido[0]}", que no se permite`];
  if (!/export\s+default\s+function\s+movimiento\s*\(/.test(codigo)) return ["falta `export default function movimiento(t, ids)`"];
  let js;
  try {
    js = esbuild.transformSync(codigo, { loader: "ts", format: "cjs", target: "es2020" }).code;
  } catch (e) {
    return [`no compila: ${String(e.message).split("\n")[0]}`];
  }
  const mod = { exports: {} };
  try {
    new Function("module", "exports", "Math", js)(mod, mod.exports, Math);
  } catch (e) {
    return [`al cargar: ${e.message}`];
  }
  const fn = mod.exports.default;
  if (typeof fn !== "function") return ["no exporta una función por defecto"];

  const errores = new Set();
  const muestras = 12;
  const reg = {}; // id -> valores de x, y, s, r, o en cada muestra
  for (let k = 0; k <= muestras; k++) {
    const t = (duracion * k) / muestras;
    let r;
    try {
      r = fn(t, ids);
    } catch (e) {
      return [...errores, `falla en t=${t.toFixed(1)}: ${e.message}`];
    }
    if (!r || typeof r !== "object") return ["no devuelve un objeto"];
    for (const [id, m] of Object.entries(r)) {
      if (id !== "escena" && !ids.includes(id)) errores.add(`mueve "${id}", que no existe en la ilustración`);
      for (const c of ["x", "y", "s", "r", "o"]) {
        if (m?.[c] !== undefined && !Number.isFinite(m[c])) errores.add(`"${id}.${c}" no es un número en t=${t.toFixed(1)}`);
      }
    }
    for (const id of ["escena", ...ids]) {
      const m = r[id] ?? {};
      const v = (reg[id] ??= { x: [], y: [], s: [], r: [], o: [] });
      v.x.push(m.x ?? 0);
      v.y.push(m.y ?? 0);
      v.s.push(m.s ?? 1);
      v.r.push(m.r ?? 0);
      v.o.push(m.o ?? 1);
    }
  }

  const rango = (a) => Math.max(...a) - Math.min(...a);
  for (const id of ["escena", ...ids]) {
    const v = reg[id];
    const tipo = id === "escena" ? "escena" : tipos[id];
    const dx = rango(v.x), dy = rango(v.y), dr = rango(v.r), ds = rango(v.s);
    if (["fondo", "escena"].includes(tipo)) {
      if (dx > 15) errores.add(`${id} (${tipo}) se desplaza ${dx.toFixed(0)} px de lado; el fondo y la escena no se desplazan así`);
      if (ds > 0.08) errores.add(`${id} (${tipo}) cambia de tamaño ${(ds * 100).toFixed(0)} %; el zoom máximo es 3 %`);
    }
    if (tipo === "planta" && dx > 20) errores.add(`${id} (planta) se traslada ${dx.toFixed(0)} px de lado; una planta se mece, no se traslada`);
    if (tipo === "luz" && (dx > 4 || dy > 4)) errores.add(`${id} (luz) se desplaza; una luz solo pulsa`);
    if (["animal", "persona"].includes(tipo) && Math.max(dx, dy) < 8) errores.add(`${id} (${tipo}) apenas se mueve (${Math.max(dx, dy).toFixed(0)} px); debe moverse al menos 8 px`);
  }
  return [...errores];
};

/** Pide a Claude Code el movimiento de la frase n como código y lo guarda en reels/<slug>/movimiento/NN.ts. Reintenta hasta tres veces. */
export const moverFrase = async (slug, n, { onLine = () => {}, indicacion = "" } = {}) => {
  const cue = cuesDe(slug)[n - 1];
  if (!cue) throw new Error(`El guion no tiene la frase ${n}`);
  const duracion = cue.end - cue.start;
  const ids = idsDe(slug, n);
  if (!ids.length) throw new Error(`La ilustración ${n} no tiene objetos nombrados (obj-…). Regenérala primero.`);
  const tipos = tiposDe(slug, n);
  const plantilla = fs
    .readFileSync(PROMPT_MOVIMIENTO, "utf8")
    .replaceAll("{{NUMERO}}", String(n))
    .replaceAll("{{DURACION}}", duracion.toFixed(1))
    .replaceAll("{{FRASE}}", cue.text)
    .replaceAll("{{IDS}}", ids.map((i) => `- ${i} (${tipos[i] ?? "objeto"})`).join("\n"))
    .replaceAll("{{INDICACION}}", indicacion ? `INDICACIÓN DEL EQUIPO (obligatoria): ${indicacion}` : "");
  let errores = [];
  for (let intento = 1; intento <= 3; intento++) {
    const { code, stdout } = await correr("claude", ["-p", plantilla], { onLine });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const codigo = sinCercas(stdout);
    errores = revisarMovimientoCodigo(codigo, ids, duracion, tipos);
    if (!errores.length) {
      fs.mkdirSync(dirMovimiento(slug), { recursive: true });
      fs.writeFileSync(path.join(dirMovimiento(slug), `${svgDeFrase(slug, n)}.ts`), codigo + "\n");
      sincronizar();
      return { n, lineas: codigo.split("\n").length };
    }
    onLine(`… frase ${n}, intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudo generar el movimiento de la frase ${n}:\n${errores.join("\n")}`);
};

/** Genera el movimiento de todas las frases con ilustración. */
export const moverTodas = async (slug, { onLine = () => {} } = {}) => {
  const total = cuesDe(slug).length;
  const fallos = [];
  const numeros = Array.from({ length: total }, (_, k) => k + 1);
  await enParalelo(numeros, PARALELO, async (n) => {
    try {
      await moverFrase(slug, n, { onLine: (l) => onLine(`[${n}] ${l}`) });
      onLine(`✓ frase ${n} de ${total}`);
    } catch (e) {
      fallos.push(e.message);
      onLine(`✗ frase ${n}: ${e.message}`);
    }
  });
  if (fallos.length) throw new Error(`${fallos.length} frase(s) sin movimiento`);
  return { total };
};

/** Pide a Claude Code el guion de una idea. No escribe nada. */
export const generarGuion = async (idea, { onLine, excluir } = {}) => {
  if (!String(idea ?? "").trim()) throw new Error("Falta la idea del video");
  const plantilla = fs
    .readFileSync(PROMPT, "utf8")
    .replace("{{IDEA}}", String(idea).trim())
    .replace("{{ESCENAS}}", ESCENA_NAMES.join(", "))
    .replace("{{OBJETOS}}", OBJETO_NAMES.join(", "));
  const { code, stdout } = await correr("claude", ["-p", plantilla], { onLine });
  if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
  return interpretarGuion(stdout, { excluir });
};

export const voz = async (slug, { onLine } = {}) => {
  const hash = hashGuion(slug); // el guion con el que se genera la voz
  const { code } = await correr(process.execPath, ["scripts/generar-voz.mjs", path.join("reels", slug, "guion.srt"), path.join("public", slug, "voz.mp3")], { onLine });
  if (code !== 0) throw new Error(`generar-voz terminó con código ${code}`);
  fs.writeFileSync(path.join(ROOT, "public", slug, "voz.meta.json"), JSON.stringify({ srtHash: hash, creado: new Date().toISOString() }, null, 2) + "\n");
};

export const still = async (slug, seg, { onLine } = {}) => {
  sincronizar();
  const t = Number(seg ?? 0);
  const { code } = await correr("npx", ["remotion", "still", "src/index.ts", pascal(slug), `out/still-${slug}-${t}s.png`, `--frame=${Math.round(t * FPS)}`], { onLine });
  if (code !== 0) throw new Error(`remotion still terminó con código ${code}`);
};

export const render = async (slug, { onLine } = {}) => {
  sincronizar();
  if (!listarSlugs().includes(slug)) throw new Error(`El Reel "${slug}" no está en el registro; revisa reels/${slug}/reel.json`);
  const { code } = await correr("npx", ["remotion", "render", "src/index.ts", pascal(slug), `out/boba-reel-${slug}.mp4`, "--concurrency=3"], { onLine });
  if (code !== 0) throw new Error(`remotion render terminó con código ${code}`);
};

// ── CLI ────────────────────────────────────────────────────────────────────────
const cli = async (cmd, a, b) => {
  const log = (l) => console.log(l);
  const need = (slug) => {
    if (!slugValido(slug) || !fs.existsSync(path.join(REELS, slug, "reel.json"))) throw new Error(`No existe reels/${slug}/reel.json. Crea el Reel con: new ${slug}`);
    return slug;
  };
  switch (cmd) {
    case "new":
      crearReel(a);
      return log(`✓ reels/${a}/ creado. Edita reel.json y guion.srt, o genera el guion con: guion ${a} "<idea>"`);
    case "guion": {
      need(a);
      log("… pidiendo el guion a Claude Code");
      const idea = leerReel(a).idea;
      if (!idea) throw new Error(`reels/${a}/reel.json no tiene "idea".`);
      const r = await generarGuion(idea, { onLine: log, excluir: a });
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
      if (b) return moverFrase(a, Number(b), { onLine: log }).then((r) => log(`✓ frase ${r.n}: ${r.lineas} líneas de movimiento`));
      return moverTodas(a, { onLine: log }).then((r) => log(`✓ ${r.total} frases con movimiento`));
    }
    case "ilustrar": {
      need(a);
      if (b) return ilustrarFrase(a, Number(b), { onLine: log }).then((r) => log(`✓ frase ${r.n}: ${r.descripcion}`));
      return ilustrarTodas(a, { onLine: log }).then((r) => log(`✓ ${r.total} frases ilustradas en public/${a}/escenas/`));
    }
    case "voz": need(a); return voz(a, { onLine: log });
    case "sync": return log(`✓ registro: ${sincronizar().join(", ")}`);
    case "still": need(a); return still(a, b, { onLine: log });
    case "render": need(a); return render(a, { onLine: log });
    case "todo": need(a); await voz(a, { onLine: log }); return render(a, { onLine: log });
    default:
      log("Uso: node scripts/reel.mjs <new|guion|voz|sync|still|render|todo> <slug> [...]");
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
