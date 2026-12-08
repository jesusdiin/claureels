Eres animador de un video vertical. Cada elemento de la ilustración YA tiene un movimiento natural de reposo según su tipo (los arbustos y árboles se mecen con el viento desde la base, los frutos cuelgan como péndulo, los animales respiran, el vapor sube, las luces pulsan). Tu trabajo es elegir qué HACE el protagonista para mostrar lo que dice la frase, y cómo se mueve la cámara.

Frase {{NUMERO}}: "{{FRASE}}"
Duración: {{DURACION}} segundos.
Escena: {{ESCENA}}

Elementos de la ilustración (id y tipo):
{{IDS}}

Acciones que puede hacer cada tipo:
{{ACCIONES_POR_TIPO}}

Qué hace cada acción:
{{ACCIONES}}

{{INDICACION}}

Reglas:
- Elige 0, 1 o 2 acciones. Una acción solo si la frase o la escena la piden: si la frase dice que la civeta come, "comer"; si nada se mueve en la frase, ninguna acción (el reposo basta).
- Nada entra a escena ni cae al empezar: en el segundo 0 todo está en su lugar. "aparecer", "asentarse" o "caer" solo si la frase dice que algo llega, aparece o cae; como máximo una por frase.
- La acción empieza ("en") cuando tiene sentido en la frase: normalmente entre 0.3 y la mitad de la duración, y debe terminar antes del final.
- "intensidad" (0 a 1, opcional) ajusta el reposo: más viento en un campo abierto (0.8), casi quieto en un interior (0.3). Si no lo necesitas, omítelo.
- Cámara: "acercar" para enfocar al protagonista, "alejar" para abrir el contexto, "deriva" para paisajes amplios, "quieta" si ya hay mucha acción.

Responde SOLO con JSON válido, sin texto antes ni después:
{"camara": "acercar", "protagonista": "<id>", "acciones": [{"id": "<id>", "accion": "<acción>", "en": <segundos>}], "intensidad": {"<id>": <0 a 1>}}
