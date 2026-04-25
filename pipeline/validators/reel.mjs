import { ESCENAS, MOTIVO_NAMES, OBJETO_NAMES, PANTALLAS_MAQUETA } from "../helpers/catalogo.mjs";
import { revisarVariedad } from "./variedad.mjs";
import { validarWidget } from "./widget.mjs";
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
