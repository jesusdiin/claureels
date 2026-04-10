// Genera la voz en off a partir de un .srt con ElevenLabs y la coloca en los tiempos exactos de cada frase.
//   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... node scripts/generar-voz.mjs guiones/voz-hora-pico.srt public/hora-pico/voz.mp3
// Usa ffmpeg del PATH o, si no hay, el que incluye Remotion. Voz sugerida: una voz cálida de la biblioteca de ElevenLabs etiquetada
// "Spanish – Mexican" / neutra (pruébala con la frase 1 antes de generar todo).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

// Lee ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID de .env si existe
try {
  process.loadEnvFile(path.join(import.meta.dirname, "..", ".env"));
} catch {}

// ffmpeg/ffprobe del sistema si están instalados; si no, los que trae Remotion (npx remotion ffmpeg)
const hasBin = (b) => {
  try {
    execFileSync(b, ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const tool = (b) => (hasBin(b) ? [b, []] : ["npx", ["remotion", b]]);
const [FFMPEG, FFMPEG_PRE] = tool("ffmpeg");
const [FFPROBE, FFPROBE_PRE] = tool("ffprobe");

const [, , srtPath, outPath] = process.argv;
const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = process.env.ELEVENLABS_VOICE_ID;
if (!srtPath || !outPath || !KEY || !VOICE) {
  console.error("Uso: ELEVENLABS_API_KEY=… ELEVENLABS_VOICE_ID=… node scripts/generar-voz.mjs <guion.srt> <salida.mp3>");
  process.exit(1);
}

// Cómo debe *sonar* (el subtítulo sigue mostrando el texto original)
const PRONUNCIA = [
  [/Boba & Coffee POS/g, "Boba and Coffee P O S"],
  [/…/g, "..."],
];

const toSec = (t) => {
  const [hms, ms] = t.trim().split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s + Number(ms) / 1000;
};
const cues = fs
  .readFileSync(srtPath, "utf8")
  .replace(/\r/g, "")
  .trim()
  .split(/\n\s*\n/)
  .map((b) => {
    const l = b.split("\n");
    const i = l.findIndex((x) => x.includes("-->"));
    const [a, z] = l[i].split("-->");
    return { start: toSec(a), end: toSec(z), text: l.slice(i + 1).join(" ") };
  });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "voz-"));
const clips = [];
for (const [k, c] of cues.entries()) {
  let text = c.text;
  for (const [re, rep] of PRONUNCIA) text = text.replace(re, rep);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true },
      previous_text: cues[k - 1]?.text,
      next_text: cues[k + 1]?.text,
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  const f = path.join(tmp, `c${k}.mp3`);
  fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
  const dur = Number(execFileSync(FFPROBE, [...FFPROBE_PRE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
  const slot = c.end - c.start;
  const tempo = dur > slot ? Math.min(dur / slot, 1.15) : 1; // acelera como máximo 15 %
  if (dur / slot > 1.15) console.warn(`⚠ Frase ${k + 1} dura ${dur.toFixed(2)} s y el espacio es ${slot.toFixed(2)} s: ajusta el .srt`);
  clips.push({ f, start: c.start, tempo });
  console.log(`✓ ${k + 1}/${cues.length}  ${dur.toFixed(2)} s / ${slot.toFixed(2)} s  ${c.text}`);
}

const args = ["-y"];
clips.forEach((c) => args.push("-i", c.f));
const chains = clips
  .map((c, i) => `[${i}:a]atempo=${c.tempo.toFixed(3)},adelay=${Math.round(c.start * 1000)}:all=1[a${i}]`)
  .join(";");
const mix = clips.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${clips.length}:normalize=0,loudnorm=I=-16:TP=-1.5[out]`;
args.push("-filter_complex", `${chains};${mix}`, "-map", "[out]", "-ar", "48000", outPath);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
execFileSync(FFMPEG, [...FFMPEG_PRE, ...args], { stdio: "inherit" });
console.log(`Listo: ${outPath}  → en reels/<slug>/reel.json añade "voice"`);
