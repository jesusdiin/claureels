import { ESCENA_NAMES } from "../helpers/catalogo.mjs";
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
  for (const [e, n] of Object.entries(conteo)) if (n > 2) errores.push(`La escena "${e}" aparece ${n} veces; máximo 2 por video.`);
  const minimo = Math.ceil(propias.length * 0.6);
  if (propias.length >= 6 && Object.keys(conteo).length < minimo)
    errores.push(`Solo ${Object.keys(conteo).length} escenas distintas; con ${propias.length} frases hacen falta al menos ${minimo}.`);
  return errores;
};
