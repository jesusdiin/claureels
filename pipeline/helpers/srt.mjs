import { leerGuion } from "../repository/reels.mjs";
// ── guion.srt ──────────────────────────────────────────────────────────────────
export const toSec = (t) => {
  const m = t.trim().match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  if (!m) return NaN;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
};

// ── etapas del pipeline ────────────────────────────────────────────────────────
export const srtTime = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};
export const parseFrasesSrt = (srt) =>
  srt.replace(/\r/g, "").trim().split(/\n\s*\n/).map((b) => {
    const l = b.split("\n");
    const ti = l.findIndex((x) => x.includes("-->"));
    return ti < 0 ? "" : l.slice(ti + 1).join(" ").trim();
  }).filter(Boolean);

/** Frases con su inicio y fin en segundos, leídas del guion guardado. */
export const cuesDe = (slug) =>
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
