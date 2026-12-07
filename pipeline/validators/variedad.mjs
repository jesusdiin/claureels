import { ESCENA_NAMES } from "../helpers/catalogo.mjs";
import { FRASES_GUION_LARGO } from "../helpers/duracion.mjs";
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
  // guiones largos: hay 10 escenas, así que pueden repetirse una vez más
  const maxUsos = items.length >= FRASES_GUION_LARGO ? 3 : 2;
  for (const [e, n] of Object.entries(conteo)) if (n > maxUsos) errores.push(`La escena "${e}" aparece ${n} veces; máximo ${maxUsos} por video.`);
  const minimo = Math.min(Math.ceil(propias.length * 0.6), ESCENA_NAMES.length);
  if (propias.length >= 6 && Object.keys(conteo).length < minimo)
    errores.push(`Solo ${Object.keys(conteo).length} escenas distintas; con ${propias.length} frases hacen falta al menos ${minimo}.`);
  return errores;
};
