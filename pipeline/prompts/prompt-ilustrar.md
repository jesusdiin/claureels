Eres ilustrador de vectores para un video vertical de contenido orgánico sobre café y bubble tea (boba). Dibuja UNA ilustración que muestre lo que dice la frase.

FRASE (lo que se dice en el video, número {{NUMERO}}):
{{FRASE}}

PROTAGONISTA (lo más visible y reconocible de la imagen, en el tercio central; su grupo lleva un id que lo nombra, p. ej. obj-civeta):
{{PROTAGONISTA}}

PERSONAJES (las personas que nombra la frase; si hay, son parte del protagonista y TIENEN que aparecer):
{{PERSONAJES}}

ESCENA (lo que debe verse; es tu guía principal: respeta la acción, lo que hay alrededor, la luz y el encuadre):
{{ESCENA}}

ESCENA ANTERIOR y ESCENA SIGUIENTE (solo para continuidad: si la escena ocurre en el mismo lugar, conserva el lugar, la paleta y la luz). NO repitas la composición de la anterior: otro encuadre, otra posición del protagonista u otro foco. No dibujes lo que pasa en ellas:
- Anterior: {{ESCENA_ANTERIOR}}
- Siguiente: {{ESCENA_SIGUIENTE}}

CONTEXTO del video (solo para entender el tema; no dibujes nada que ni la frase ni la escena pidan):
{{IDEA}}

Entrega un único SVG completo, y nada más: sin texto antes ni después, sin bloques de código.

Requisitos técnicos:
- Raíz: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"> con <title> en español que diga en pocas palabras qué se ve (sustantivos concretos de la frase).
- Solo formas vectoriales: path, circle, ellipse, rect, polygon, polyline, line, g, defs, linearGradient, radialGradient, clipPath, stop. Gradientes y clipPath con id únicos.
- Prohibido: script, foreignObject, image, iframe, style con @import, atributos on*, enlaces externos (href o src que no empiecen con #), fuentes externas.
- Detalle real: al menos 3 planos (fondo con paisaje o luz, plano medio con los protagonistas, primer plano con detalle), sombras suaves con gradientes, y al menos 25 formas.
- Cada objeto que nombra la frase debe aparecer de forma reconocible, no como símbolo genérico. Si la frase nombra un animal, un fruto, un lugar o una persona, dibújalo con sus rasgos principales.
- Personas: solo las de PERSONAJES. Cada personaje va en su propio <g id="obj-<nombre>" data-tipo="persona"> (p. ej. obj-hakam, obj-monje-anciano), de cuerpo entero o medio cuerpo según el encuadre, con proporciones naturales, rostro sencillo (ojos, cejas y nariz, sin caricatura) y la ropa y rasgos descritos. Deben estar HACIENDO la acción de la escena (brazos en posición de verter, pesar, cargar o conversar, cuerpo girado hacia lo que hacen), no de pie inmóviles mirando al frente. Sin personajes, no dibujes personas.
- Formato vertical a pantalla completa: la ilustración cubre todo el lienzo de 1080×1920, sin bordes ni marcos. El fondo llega hasta los bordes.
- Composición: el contenido principal ocupa el tercio central (protagonistas grandes, entre y≈600 y y≈1500); en la franja superior (y=0 a 420) deja espacio libre o un fondo sencillo, porque ahí van los subtítulos. La franja inferior (y≈1500 a 1920) es primer plano con detalle (objetos de la escena, manos, textura del suelo o la mesa), nunca una superficie lisa vacía.
- Paleta cálida de la marca: café, caramelo, crema, verde hoja y un acento azul noche o rojo cereza cuando haga falta. No uses negro puro en el fondo.
- Sin texto escrito dentro de la ilustración (ni letras ni números).
- Agrupado obligatorio: cada figura u objeto (animal, persona, planta, taza, libro, fruto) va dentro de UN solo <g> que contenga todas sus partes. No dejes partes de un objeto sueltas en el nivel superior. Fondos (cielo, colinas, campo) también van en grupos.
- Nombre de cada objeto: cada grupo de figura u objeto lleva id="obj-<nombre>" en minúsculas y sin acentos (p. ej. obj-cabra-1, obj-pastor, obj-taza). Cada id es único. Los gradientes y clipPath NO usan el prefijo obj-.
- Cada objeto con id="obj-…" debe ser visible y reconocible; no uses más de 8 objetos por imagen. Los detalles del entorno que pide la escena (muebles, plantas al fondo, estantes, ventanas) van dentro de los grupos de fondo, sin id obj- propio.
- Tipo de cada objeto: cada grupo obj-… lleva data-tipo con uno de estos valores, que decide cómo se mueve en el video:
  "animal" (mamífero, reptil; se mueve desde las patas), "ave" (pájaro en vuelo o posado), "persona", "arbol" (tronco y copa grandes), "arbusto" (cafeto, mata, rama con hojas que nace del suelo), "hierba" (pasto, hojas sueltas a ras de suelo), "fruto" (cereza, racimo o fruto que CUELGA de una rama), "objeto" (taza, libro, saco, piedra, grano suelto: no se mueve solo), "liquido" (café servido, agua en un recipiente), "vapor" (vapor de una taza, humo), "luz" (sol, luna, lámpara, destello), "fondo" (cielo, colinas, campo, pared) o "fx" (partículas, hojas que caen, polvo).
  Ejemplo: <g id="obj-cafeto-1" data-tipo="arbusto">. Una mata de café NUNCA es "animal". Cada planta o árbol va en su propio grupo, no todo un cafetal en un grupo.
- No uses data-anim: el movimiento no lo define la ilustración, sino el guion de movimiento de la frase.
