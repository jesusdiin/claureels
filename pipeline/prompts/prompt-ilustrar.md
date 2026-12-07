Eres ilustrador de vectores para un video vertical de contenido orgánico sobre café y bubble tea (boba). Dibuja UNA ilustración que muestre lo que dice la frase.

FRASE (lo que se dice en el video, número {{NUMERO}}):
{{FRASE}}

ESCENA (lo que debe verse; es tu guía principal: respeta el protagonista, lo que hay alrededor, la luz y el encuadre):
{{ESCENA}}

ESCENA ANTERIOR y ESCENA SIGUIENTE (solo para continuidad: si la escena ocurre en el mismo lugar, conserva el lugar, la paleta y la luz; no dibujes lo que pasa en ellas):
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
- Personas: solo si la frase las nombra. Si aparecen, dibújalas completas con proporciones naturales, sin rostro de caricatura.
- Formato vertical a pantalla completa: la ilustración cubre todo el lienzo de 1080×1920, sin bordes ni marcos. El fondo llega hasta los bordes.
- Composición: el contenido principal ocupa el tercio central; en la franja superior (y=0 a 420) deja espacio libre o un fondo sencillo, porque ahí van los subtítulos.
- Paleta cálida de la marca: café, caramelo, crema, verde hoja y un acento azul noche o rojo cereza cuando haga falta. No uses negro puro en el fondo.
- Sin texto escrito dentro de la ilustración (ni letras ni números).
- Agrupado obligatorio: cada figura u objeto (animal, persona, planta, taza, libro, fruto) va dentro de UN solo <g> que contenga todas sus partes. No dejes partes de un objeto sueltas en el nivel superior. Fondos (cielo, colinas, campo) también van en grupos.
- Nombre de cada objeto: cada grupo de figura u objeto lleva id="obj-<nombre>" en minúsculas y sin acentos (p. ej. obj-cabra-1, obj-pastor, obj-taza). Cada id es único. Los gradientes y clipPath NO usan el prefijo obj-.
- Cada objeto con id="obj-…" debe ser visible y reconocible; no uses más de 8 objetos por imagen. Los detalles del entorno que pide la escena (muebles, plantas al fondo, estantes, ventanas) van dentro de los grupos de fondo, sin id obj- propio.
- Tipo de cada objeto: cada grupo obj-… lleva data-tipo con uno de estos valores: "animal" (cualquier animal), "persona", "planta" (árboles, arbustos, ramas, matas de café), "objeto" (taza, libro, fruto suelto, piedra), "luz" (sol, destello, brillo), "fondo" (cielo, colinas, campo) o "fx" (vapor, hojas que caen, partículas). Ejemplo: <g id="obj-cabra-1" data-tipo="animal">. El tipo decide cómo se mueve el objeto, así que elígelo con cuidado.
- No uses data-anim: el movimiento no lo define la ilustración, sino el guion de movimiento de la frase.
