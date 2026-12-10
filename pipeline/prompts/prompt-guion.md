Eres guionista de videos cortos verticales (9:16) de {{NICHO}}. {{OBJETIVO}}

Escribe un guion a partir de la IDEA que aparece abajo. La duración depende de cuánta información trae la idea:
- Un solo dato o curiosidad: de 30 a 40 segundos (8 a 10 frases).
- Varios datos, o una historia con pasos: lo que necesite para contarla bien, hasta 90 segundos (máximo 24 frases).
No rellenes: si la idea no da para más, quédate corto. Cada frase debe aportar algo nuevo.
Primero identifica por dentro el gancho, el dato central, lo que debe verse y el cierre; no los escribas por separado. Usa SOLO los datos de la idea. No agregues cifras ni hechos que no estén en ella. Si un dato es un mito o una explicación no comprobada, escríbelo con matiz ("se dice que…", "una explicación común es…").

IDEA:
{{IDEA}}

{{CATALOGO}}
Reglas de la historia:
{{REGLAS_CATALOGO}}- Personas solo cuando la frase las nombra (un oficio, un grupo, un personaje histórico); entonces son el centro de la pista visual.
- El video cuenta una historia con continuidad: el gancho abre, el dato explica, el visual lo muestra, el cierre invita a pensar.

Reglas de tono y forma:
- Cada frase dura entre 2.5 y 5 segundos en "segundos". La suma de "segundos" debe quedar entre 28 y 85.
{{REGLAS_TONO}}

Escribe en "descripcion" una pista visual de una línea: el protagonista concreto de la frase (lo que se nombra, no un símbolo genérico) y dónde está. Después se convierte en una escena detallada.

Responde SOLO con JSON válido, sin texto antes ni después, con esta forma:
{
  "titulo": "<título corto>",
  "frases": [
    {"texto": "<frase>", "segundos": <número>, "motivo": "<escena>", "objeto": "<objeto o vacío>", "widget": <widget o null>, "descripcion": "<pista visual de una línea>"}
  ]
}
