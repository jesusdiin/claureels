import { PROMPT_ILUSTRAR, ROOT } from "../utils/paths.mjs";
import { guardarReel, leerGuion, leerReel } from "../repository/reels.mjs";
import { extraerSvg, tituloSvg } from "../helpers/svg.mjs";
import { parseFrasesSrt } from "../helpers/srt.mjs";
import { pedirAClaude } from "../utils/claude.mjs";
import { revisarPersonajes, revisarPertinencia, revisarProtagonista, revisarSvg } from "../validators/svg.mjs";
import { moverFrase } from "./movimiento.mjs";
import { PARALELO, enParalelo } from "../utils/paralelo.mjs";
import { aplicarPerfil } from "../helpers/perfil-prompt.mjs";
import { leerPerfil, perfilDe } from "../repository/perfiles.mjs";
import fs from "node:fs";
import path from "node:path";

export const guardarIlustracion = (slug, n, svg) => {
  const nn = String(n).padStart(2, "0");
  const dir = path.join(ROOT, "public", slug, "escenas");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${nn}.svg`), svg + "\n");
  const reel = leerReel(slug);
  const ilustracion = `${slug}/escenas/${nn}.svg`;
  const motivos = (reel.motivos ?? []).slice();
  const i = motivos.findIndex((m) => m.cue === n);
  const titulo = tituloSvg(svg);
  // la descripción de la escena la escribe el guion o el usuario; el <title> del SVG va aparte
  if (i >= 0) motivos[i] = { ...motivos[i], ilustracion, titulo };
  else motivos.push({ cue: n, motivo: "origen", ilustracion, titulo });
  guardarReel(slug, { ...reel, motivos: motivos.sort((a, b) => a.cue - b.cue) });
};

/** Composición de las ilustraciones de frase: arriba van los subtítulos. */
export const COMPOSICION_FRASE =
  "el contenido principal ocupa el tercio central (protagonistas grandes, entre y≈600 y y≈1500); en la franja superior (y=0 a 420) deja espacio libre o un fondo sencillo, porque ahí van los subtítulos. La franja inferior (y≈1500 a 1920) es primer plano con detalle (objetos de la escena, manos, textura del suelo o la mesa), nunca una superficie lisa vacía.";

/**
 * Pide a Claude un SVG con el prompt del ilustrador y lo valida (estructura, protagonista, personajes).
 * Reintenta hasta tres veces. `etiqueta` nombra lo que se dibuja en el log ("frase 3", "portada").
 * Devuelve el SVG; no guarda nada.
 */
export const dibujarSvg = async (
  { frase, protagonista, personajes = [], escena, anterior, siguiente, idea, numero, composicion = COMPOSICION_FRASE, etiqueta, perfil = leerPerfil() },
  { onLine = () => {} } = {},
) => {
  const plantilla = aplicarPerfil(
    fs
    .readFileSync(PROMPT_ILUSTRAR, "utf8")
    .replace("{{FRASE}}", () => frase)
    .replace("{{PROTAGONISTA}}", () => protagonista || "(dedúcelo de la frase: el sustantivo concreto que nombra)")
    .replace("{{PERSONAJES}}", () => (personajes.length ? personajes.map((p) => `- ${p}`).join("\n") : "(ninguno: no dibujes personas)"))
    .replace("{{ESCENA}}", () => escena || "(sin descripción: dedúcela de la frase, con un entorno y una luz concretos)")
    .replace("{{ESCENA_ANTERIOR}}", () => anterior || "(no hay)")
    .replace("{{ESCENA_SIGUIENTE}}", () => siguiente || "(no hay)")
    .replace("{{IDEA}}", () => idea ?? "")
    .replace("{{NUMERO}}", () => String(numero ?? ""))
    .replace("{{COMPOSICION}}", () => composicion),
    perfil,
  );
  let errores = [];
  for (let intento = 1; intento <= 3; intento++) {
    // la salida de Claude (el SVG) no va al log: solo el avance
    onLine(`… ${etiqueta}: dibujando${intento > 1 ? ` (intento ${intento})` : ""}`);
    const inicio = Date.now();
    const { code, stdout } = await pedirAClaude(plantilla, { tarea: "ilustrar" });
    if (code !== 0) throw new Error(`claude -p terminó con código ${code}`);
    const svg = extraerSvg(stdout);
    errores = revisarSvg(svg);
    // con personajes, ellos son el protagonista y se revisan por su tipo (sus ids llevan su nombre, no "comerciantes")
    if (!errores.length && protagonista && !personajes.length) errores = revisarProtagonista(protagonista, svg);
    if (!errores.length) errores = revisarPersonajes(personajes, svg);
    if (!errores.length) {
      onLine(`✓ ${etiqueta}: SVG listo en ${Math.round((Date.now() - inicio) / 1000)} s · ${tituloSvg(svg) ?? ""}`);
      return svg;
    }
    onLine(`… ${etiqueta}, intento ${intento} no pasó: ${errores.join("; ")}`);
  }
  throw new Error(`No se pudo ilustrar ${etiqueta}:\n${errores.join("\n")}`);
};

/** Genera el SVG de la frase n (1-based) con Claude Code, lo guarda y le genera su movimiento. */
export const ilustrarFrase = async (slug, n, { onLine = () => {} } = {}) => {
  const frase = parseFrasesSrt(leerGuion(slug))[n - 1];
  if (!frase) throw new Error(`El guion no tiene la frase ${n}`);
  const reel = leerReel(slug);
  const motivo = (k) => (reel.motivos ?? []).find((m) => m.cue === k);
  const escena = (k) => motivo(k)?.descripcion?.trim();
  const svg = await dibujarSvg(
    {
      frase,
      protagonista: motivo(n)?.protagonista?.trim(),
      personajes: (motivo(n)?.personajes ?? []).filter((p) => String(p).trim()),
      escena: escena(n),
      anterior: escena(n - 1),
      siguiente: escena(n + 1),
      idea: reel.idea,
      numero: n,
      etiqueta: `frase ${n}`,
      perfil: perfilDe(slug),
    },
    { onLine },
  );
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
  return { n, titulo: tituloSvg(svg), movimiento };
};

export const ilustrarTodas = async (slug, { onLine = () => {} } = {}) => {
  const total = parseFrasesSrt(leerGuion(slug)).length;
  const fallos = [];
  const numeros = Array.from({ length: total }, (_, k) => k + 1);
  // cada frase escribe su propio SVG; guardarIlustracion actualiza reel.json de forma síncrona, así que no se pisan
  await enParalelo(numeros, PARALELO, async (n, carril) => {
    const linea = (l) => onLine(`@${carril} ${l}`);
    try {
      await ilustrarFrase(slug, n, { onLine: linea });
      linea(`✓ frase ${n} de ${total}`);
    } catch (e) {
      fallos.push(e.message);
      linea(`✗ frase ${n}: ${e.message}`);
    }
  });
  if (fallos.length) throw new Error(`${fallos.length} frase(s) sin ilustración`);
  return { total };
};
