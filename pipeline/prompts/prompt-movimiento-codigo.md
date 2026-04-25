Escribe el movimiento de UNA frase de un video vertical (1080×1920) como una función TypeScript. Responde solo con el código, sin explicación ni bloque de markdown.

Frase {{NUMERO}}: "{{FRASE}}"
Duración de la frase: {{DURACION}} segundos.

Objetos de la ilustración, cada uno con su tipo (usa solo estos ids, tal cual):
{{IDS}}

Además existe la clave "escena", que mueve la ilustración completa.

{{INDICACION}}

Forma exacta del archivo:

export default function movimiento(t: number, ids: string[]): Record<string, { x?: number; y?: number; s?: number; r?: number; o?: number }> {
  // t son segundos desde el inicio de la frase, de 0 a {{DURACION}}.
  // x, y: píxeles. s: escala (1 = tamaño normal). r: grados. o: opacidad de 0 a 1.
  // Devuelve solo los objetos que se mueven. Lo que no aparece queda quieto.
}

Movimiento según el tipo. Cada tipo se mueve como lo haría en la vida real; no uses un paneo lateral para todo.
- animal: salta con arco y aterriza con aplastamiento corto (s baja a 0.93 un instante). Entre saltos, un balanceo vertical de 2 a 4 px. Solo se desplaza en x si la frase dice que camina o corre, y entonces con rebote de paso de 4 a 8 px en y.
- persona: avanza con paso (rebote vertical de 4 a 8 px en y). Solo se desplaza en x si la frase dice que camina.
- planta: se mece girando alrededor de su base (r de 2 a 5 grados, ida y vuelta, con una fase distinta para cada id). Sin desplazamiento en x.
- objeto: si cae, cae con aceleración (y de arriba hacia su lugar) y rebota una vez de 10 a 20 px. Si flota, vaivén vertical de 6 a 12 px. Sin desplazamiento en x salvo que la frase lo pida.
- luz: pulso de opacidad (o de 0.6 a 1) o de escala (1 a 1.08). Nunca se desplaza.
- fondo: casi quieto. Como mucho zoom de 1.00 a 1.03 sobre toda la escena. Sin desplazamiento en x.
- fx: partículas que suben (y negativa) y se desvanecen (o de 1 a 0), o hojas que caen con vaivén de 10 a 20 px en x.
- "escena": zoom de 1.00 a 1.03 como máximo. Sin paneo lateral.

Reglas de forma:
- Define tus tramos con una función local, por ejemplo:
  const tramo = (t: number, a: number, b: number, v0: number, v1: number) => { const p = Math.min(1, Math.max(0, (t - a) / (b - a))); return v0 + (v1 - v0) * (1 - Math.pow(1 - p, 3)); };
- Solo usa Math. No uses import, require, fetch, window, document, eval, Function, timers ni variables globales.
- Cada objeto con tipo animal o persona debe moverse al menos 8 px en x o en y durante la frase. Un rebote de 2 o 3 px no cuenta.
- Todo ocurre dentro de los {{DURACION}} segundos. Los balanceos repetidos pueden seguir con funciones seno.
- No pongas más de 60 líneas.
