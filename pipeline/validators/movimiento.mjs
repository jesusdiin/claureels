import * as esbuild from "esbuild";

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
