/** Una descripción de escena útil para ilustrar tiene al menos esta cantidad de palabras. */
export const MIN_PALABRAS_ESCENA = 25;

export const palabras = (t) => String(t ?? "").trim().split(/\s+/).filter(Boolean).length;

/** Avisos (no bloquean) para descripciones demasiado cortas. `descripciones` va en orden de frase. */
export const avisosDescripcion = (descripciones) =>
  descripciones.flatMap((d, i) =>
    palabras(d) < MIN_PALABRAS_ESCENA ? [`Frase ${i + 1}: la escena tiene ${palabras(d)} palabras; describe también el entorno, la luz y el encuadre`] : [],
  );

/**
 * Palabras que nombran personas (sin acentos). Raíces de oficios con sus plurales y femeninos, y gentilicios
 * solo en plural ("los holandeses"), porque en singular suelen ser adjetivos ("el imperio otomano").
 */
const PERSONAS = new RegExp(
  "^(" +
    [
      "comerciantes?", "mercader(es)?", "vendedor(a|es|as)?", "monj(e|es|a|as)", "sacerdot(e|es|isa|isas)", "pastor(a|es|as)?",
      "baristas?", "campesin(o|a|os|as)", "agricultor(a|es|as)?", "granjer(o|a|os|as)", "recolector(a|es|as)?",
      "cafeter(o|a)s", "cafetero", "tostador(a|es|as)?", "mujer(es)?", "hombres?", "gente", "personas?", "familias?",
      "nin(o|a|os|as)", "abuel(o|a|os|as)", "sultan(a|es|as)?", "rey(es)?", "reinas?", "emperador(es)?", "emperatriz",
      "princes(a|as)", "principes?", "viajer(o|a|os|as)", "soldados?", "marineros?", "explorador(a|es|as)?", "clientes?",
      "turistas?", "esclav(o|a|os|as)", "trabajador(a|es|as)?", "jornaler(o|a|os|as)", "cientific(o|a|os|as)", "medic(o|a|os|as)",
      "poetas?", "escritor(a|es|as)?", "artistas?", "musicos?", "fundador(a|es|as)?", "duen(o|a|os|as)", "propietari(o|a|os|as)",
      "inmigrantes?", "colon(o|a|os|as)", "sufies", "derviches?", "jeques?", "obrer(o|a|os|as)", "frailes?", "misioneros?",
      "holandeses", "franceses", "ingleses", "otomanos", "arabes", "europeos", "turcos", "etiopes", "yemenies", "sirios",
      "tribus?", "pastores", "mercaderes",
    ].join("|") +
    ")$",
);

/** ¿La frase nombra personas? (oficios, grupos, gentilicios en plural). */
export const nombraPersonas = (frase) =>
  String(frase ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z]+/)
    .some((w) => w && PERSONAS.test(w));
