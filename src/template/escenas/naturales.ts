import tabla from "./naturales.json";
import type { Mov, Movimiento } from "./movimiento";

/**
 * Movimientos naturales por tipo de elemento. Todo es determinista: depende solo de `t` (segundos desde
 * el inicio de la frase) y de una fase estable por id, así el render y la vista previa coinciden.
 *
 * - Reposo: cada tipo se mueve siempre como lo haría en la vida real (los cafetos se mecen desde la base,
 *   los frutos cuelgan como péndulo, los animales respiran, el vapor sube). En t = 0 todo está en su lugar.
 * - Acciones: lo que la frase pide al protagonista (saltar, comer, caer…), a partir del segundo `en`.
 * - Cámara: un movimiento suave de toda la ilustración.
 */

export type Tipo = keyof typeof tabla.tipos;
export type Accion = keyof typeof tabla.acciones;
export type Camara = "quieta" | "acercar" | "alejar" | "deriva";
export type PlanMovimiento = {
  camara?: Camara;
  protagonista?: string;
  acciones?: { id: string; accion: Accion; en: number }[];
  /** 0 a 1; cuánto se nota el reposo de cada objeto (por defecto 0.6) */
  intensidad?: Record<string, number>;
};

const TAU = Math.PI * 2;
const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const salida = (p: number) => 1 - Math.pow(1 - limitar(p), 3); // ease-out cúbica
const entrada = (p: number) => Math.pow(limitar(p), 2); // aceleración (gravedad)
const suave = (p: number) => {
  const x = limitar(p);
  return x * x * (3 - 2 * x);
};

/** Fase estable 0–1 a partir del id: dos cafetos no se mecen al mismo tiempo. */
export const faseDe = (id: string) => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return (h % 10000) / 10000;
};

export const tipoNormal = (tipo?: string): Tipo => {
  const t = (tabla.alias as Record<string, string>)[tipo ?? ""] ?? tipo;
  return (t && t in tabla.tipos ? t : "objeto") as Tipo;
};

/** Punto desde el que gira y escala cada tipo, como fracción de su caja (x, y). */
export const pivoteDe = (tipo?: string): [number, number] => {
  const giro = tabla.tipos[tipoNormal(tipo)].giro;
  return giro === "arriba" ? [0.5, 0] : giro === "centro" ? [0.5, 0.5] : [0.5, 1];
};

/** Viento: dos ondas de distinta frecuencia y una ráfaga lenta que sube y baja. */
const viento = (t: number, f: number, grados: number, hz: number) => {
  const rafaga = 0.7 + 0.3 * Math.sin(TAU * 0.07 * t + f * TAU);
  return grados * rafaga * (0.75 * Math.sin(TAU * hz * t + f * TAU) + 0.25 * Math.sin(TAU * hz * 2.3 * t + f * 9));
};

/** Movimiento de reposo de un tipo. `k` (0–1) escala la amplitud. */
export const reposo = (tipo: Tipo, t: number, f: number, k = 0.6): Mov => {
  const a = 0.4 + k; // 0.4–1.4
  switch (tipo) {
    case "arbol":
      return { r: viento(t, f, 0.7 * a, 0.22) };
    case "arbusto":
      return { r: viento(t, f, 1.5 * a, 0.32) };
    case "hierba":
      return { r: viento(t, f, 4 * a, 0.55) };
    case "fruto":
      return { r: 2.5 * a * Math.sin(TAU * 0.45 * t + f * TAU) * (0.8 + 0.2 * Math.sin(TAU * 0.07 * t)) };
    case "animal":
    case "persona":
      // respiración: se expande un poco desde los pies, sin moverse de lugar
      return { s: 1 + 0.012 * a * (0.5 - 0.5 * Math.cos(TAU * 0.28 * t + f * TAU)) };
    case "ave":
      return { y: 7 * a * Math.sin(TAU * 0.45 * t + f * TAU), r: 2 * a * Math.sin(TAU * 0.45 * t + f * TAU + 1) };
    case "liquido":
      return { s: 1 + 0.005 * a * Math.sin(TAU * 0.5 * t + f * TAU) };
    case "vapor": {
      // sube y se desvanece en bucle; al reiniciar es invisible, así no se nota el salto
      const c = (t / 3.2 + f) % 1;
      return { y: -70 * a * c, s: 1 + 0.1 * c, o: Math.sin(Math.PI * c) * 0.9 };
    }
    case "luz":
      return { o: 0.86 + 0.14 * a * Math.sin(TAU * 0.3 * t + f * TAU), s: 1 + 0.025 * a * Math.sin(TAU * 0.3 * t + f * TAU) };
    case "fondo":
      return { x: 4 * a * Math.sin(TAU * 0.045 * t + f * TAU), y: 2 * a * Math.sin(TAU * 0.06 * t + f * TAU) };
    case "fx":
      return { x: 12 * a * Math.sin(TAU * 0.2 * t + f * TAU), y: 10 * a * Math.sin(TAU * 0.27 * t + f * 5), o: 0.75 + 0.25 * Math.sin(TAU * 0.35 * t + f * TAU) };
    default:
      return {}; // objeto: quieto
  }
};

/** Acción que empezó hace `u` segundos (u < 0: todavía no empieza). */
export const accion = (nombre: Accion, u: number, tipo: Tipo): Mov => {
  switch (nombre) {
    case "saltar": {
      if (u < 0 || u > 0.95) return {};
      if (u < 0.15) return { s: 1 - 0.05 * Math.sin((Math.PI * u) / 0.15), y: 4 * Math.sin((Math.PI * u) / 0.15) }; // se agacha
      if (u < 0.72) return { y: -75 * Math.sin((Math.PI * (u - 0.15)) / 0.57) }; // arco
      return { s: 1 - 0.06 * Math.sin((Math.PI * (u - 0.72)) / 0.23) }; // aterriza
    }
    case "caminar": {
      if (u < 0) return {};
      const avance = 220 * salida(u / 3.5);
      return { x: avance, y: -5 * Math.abs(Math.sin(TAU * 1.1 * u)) * (1 - limitar((u - 3.5) / 0.4)) };
    }
    case "hablar": {
      if (u < 0 || u > 2.2) return {};
      const env = Math.sin((Math.PI * u) / 2.2); // entra y sale suave
      // inclinación hacia adelante + gesto alterno con una pausa a la mitad
      const gesto = Math.sin(TAU * 1.3 * u) * (u > 0.9 && u < 1.2 ? 0.3 : 1);
      return { r: env * (-1.5 + 1.8 * gesto), y: env * 1.5 * Math.abs(gesto) };
    }
    case "trabajar": {
      if (u < 0 || u > 2.4) return {};
      // tres inclinaciones hacia adelante, con subida más lenta que la bajada
      const ciclo = (u % 0.8) / 0.8;
      const p = ciclo < 0.4 ? suave(ciclo / 0.4) : 1 - suave((ciclo - 0.4) / 0.6);
      return { r: -4 * p, y: 3 * p, s: 1 - 0.01 * p };
    }
    case "comer": {
      if (u < 0 || u > 1.4) return {};
      return { r: 5 * Math.pow(Math.sin(TAU * (u / 1.4)), 2), y: 3 * Math.pow(Math.sin(TAU * (u / 1.4)), 2) };
    }
    case "mirar": {
      if (u < 0 || u > 1.6) return {};
      const p = u < 0.35 ? suave(u / 0.35) : u > 1.25 ? 1 - suave((u - 1.25) / 0.35) : 1;
      return { r: -4 * p };
    }
    case "aparecer": {
      if (u < 0) return { o: 0 };
      const p = salida(u / 0.6);
      return { o: p, y: 24 * (1 - p), s: 0.97 + 0.03 * p };
    }
    case "asentarse": {
      if (u < 0) return { o: 0 };
      const p = salida(u / 0.5);
      return { o: limitar(u / 0.3), y: -10 * (1 - p) };
    }
    case "volar": {
      if (u < 0) return {};
      return { x: 170 * u, y: -18 * u + 10 * Math.sin(TAU * 0.9 * u) };
    }
    case "caer": {
      if (tipo === "fruto") {
        // se suelta de la rama y cae al suelo con un rebote corto
        if (u < 0) return {};
        const caida = 320;
        if (u < 0.6) return { y: caida * entrada(u / 0.6), r: 50 * (u / 0.6) };
        const rebote = u < 0.85 ? 18 * Math.sin((Math.PI * (u - 0.6)) / 0.25) : 0;
        return { y: caida - rebote, r: 50 };
      }
      // un objeto cae desde arriba hasta su lugar
      if (u < 0) return { o: 0, y: -280 };
      if (u < 0.55) return { y: -280 * (1 - entrada(u / 0.55)) };
      return { y: u < 0.8 ? -14 * Math.sin((Math.PI * (u - 0.55)) / 0.25) : 0 };
    }
    case "flotar":
      return u < 0 ? {} : { y: -8 * Math.sin(TAU * 0.4 * u) };
    case "servir": {
      if (u < 0) return { s: 0.85, o: 0.7 };
      const p = salida(u / 1.2);
      return { s: 0.85 + 0.15 * p, o: 0.7 + 0.3 * p };
    }
    default:
      return {};
  }
};

const camara = (c: Camara | undefined, t: number): Mov | undefined => {
  switch (c ?? "acercar") {
    case "acercar":
      return { s: 1 + 0.04 * (1 - Math.exp(-t / 4)) };
    case "alejar":
      return { s: 1.04 - 0.04 * (1 - Math.exp(-t / 4)) };
    case "deriva":
      return { x: 10 * Math.sin(TAU * 0.04 * t), s: 1.02 };
    default:
      return undefined;
  }
};

/** Suma dos movimientos: desplazamientos y giros se suman; escala y opacidad se multiplican. */
const combinar = (a: Mov, b: Mov): Mov => ({
  x: (a.x ?? 0) + (b.x ?? 0),
  y: (a.y ?? 0) + (b.y ?? 0),
  r: (a.r ?? 0) + (b.r ?? 0),
  s: (a.s ?? 1) * (b.s ?? 1),
  o: (a.o ?? 1) * (b.o ?? 1),
});

/** Convierte un plan de frase (lo que eligió Claude, o nada) en la función de movimiento de la plantilla. */
export const crearMovimiento = (plan: PlanMovimiento = {}): Movimiento => {
  const fn: Movimiento = (t, ids, tipos = {}) => {
    const r: Record<string, Mov> = {};
    const cam = camara(plan.camara, t);
    if (cam) r.escena = cam;
    for (const id of ids) {
      const tipo = tipoNormal(tipos[id]);
      let m = reposo(tipo, t, faseDe(id), plan.intensidad?.[id]);
      for (const a of plan.acciones ?? []) if (a.id === id) m = combinar(m, accion(a.accion, t - a.en, tipo));
      r[id] = m;
    }
    return r;
  };
  fn.natural = true;
  return fn;
};
