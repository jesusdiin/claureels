/** Ilustra todas las frases del guion, una por una. */
/** Cuántas frases se generan a la vez en una tanda. Por defecto 3; cámbialo con REEL_PARALELO. */
export const PARALELO = Math.max(1, Number(process.env.REEL_PARALELO) || 3);

/**
 * Ejecuta fn(item, carril) sobre cada item con como máximo `limite` trabajos a la vez. `carril` (1 a limite)
 * dice qué trabajador lo corre; el log lo usa para mostrar una columna por trabajador.
 */
export const enParalelo = async (items, limite, fn) => {
  let siguiente = 0;
  const trabajador = async (_, k) => {
    while (siguiente < items.length) {
      const item = items[siguiente++];
      await fn(item, k + 1);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limite, items.length) }, trabajador));
};
