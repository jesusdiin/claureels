import { REELS, ROOT } from "../utils/paths.mjs";
import { slugValido } from "../helpers/nombres.mjs";
import { sincronizar } from "./registro.mjs";
import { validarReel } from "../validators/reel.mjs";
import { validarSrt } from "../validators/srt.mjs";
import { leerPerfil, perfilDe, PERFIL_PREDETERMINADO } from "./perfiles.mjs";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

// ── lectura y escritura de Reels ───────────────────────────────────────────────
export const listarSlugs = () =>
  fs
    .readdirSync(REELS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(REELS, d.name, "reel.json")))
    .map((d) => d.name)
    .sort();

export const leerReel = (slug) => JSON.parse(fs.readFileSync(path.join(REELS, slug, "reel.json"), "utf8"));
export const leerGuion = (slug) => fs.readFileSync(path.join(REELS, slug, "guion.srt"), "utf8");
export const hashGuion = (slug) => createHash("sha256").update(leerGuion(slug)).digest("hex");

/** Estado de la voz: none = no existe; ok = generada del guion actual; stale = el guion cambió después; unknown = sin registro */
export const estadoVoz = (slug) => {
  if (!fs.existsSync(path.join(ROOT, "public", slug, "voz.mp3"))) return "none";
  const meta = path.join(ROOT, "public", slug, "voz.meta.json");
  if (!fs.existsSync(meta)) return "unknown";
  return JSON.parse(fs.readFileSync(meta, "utf8")).srtHash === hashGuion(slug) ? "ok" : "stale";
};

/** Crea reels/<slug>/ con el perfil de marca indicado (su cierre como punto de partida). */
export const crearReel = (slug, { perfil = PERFIL_PREDETERMINADO } = {}) => {
  const p = leerPerfil(perfil);
  if (!slugValido(slug)) throw new Error("Usa un slug en minúsculas con guiones, p. ej. cafe-helado");
  const dir = path.join(REELS, slug);
  if (fs.existsSync(dir)) throw new Error(`Ya existe reels/${slug}/`);
  fs.mkdirSync(dir, { recursive: true });
  guardarReel(slug, {
    perfil: p.id,
    queue: 9,
    phoneIn: { cue: 1, offset: 1.5 },
    statAt: { cue: 5, offset: 0 },
    endAt: { cue: 5, offset: 4 },
    labels: [],
    escena: "motivos",
    motivos: [],
    recording: { kind: "none" },
    stat: { value: "", unit: "", caption: "" },
    endCard: { ...p.cierre, logo: false },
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
export const guardarGuion = (slug, srt, perfil = perfilDe(slug)) => {
  const v = validarSrt(srt, perfil);
  if (!v.ok) throw new Error(v.errores.join("\n"));
  const dir = path.join(REELS, slug);
  const destino = path.join(dir, "guion.srt");
  if (fs.existsSync(destino)) fs.copyFileSync(destino, path.join(dir, "guion.anterior.srt"));
  fs.writeFileSync(destino, srt.replace(/\r/g, "").trim() + "\n");
  sincronizar();
  return v;
};
