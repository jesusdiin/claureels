/** Ilustra todas las frases del guion, una por una. */
/** Cuántas frases se generan a la vez en una tanda. Por defecto 3; cámbialo con REEL_PARALELO. */
export const PARALELO = Math.max(1, Number(process.env.REEL_PARALELO) || 3);

/** Ejecuta fn sobre cada item con como máximo `limite` trabajos a la vez. */
export const enParalelo = async (items, limite, fn) => {
  let siguiente = 0;
  const trabajador = async () => {
    while (siguiente < items.length) {
      const item = items[siguiente++];
      await fn(item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limite, items.length) }, trabajador));
};
