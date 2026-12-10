# Boba & Coffee POS · Reels 9:16 (Remotion)

Cada Reel es una carpeta en `reels/<slug>/`:

    reels/hora-pico/
      reel.json      # diseño, etiquetas, tiempos, grabación, música, cierre
      guion.srt      # el texto y los tiempos de cada frase (fuente de verdad)
    public/hora-pico/  # assets: voz.mp3, app.mp4 (grabación real)

## Flujo (CLI)

    npm run reel -- new <slug> [perfil]        # crea reels/<slug>/ con el perfil de marca (boba si no se indica)
    npm run reel:guion -- <slug> "<idea>"      # guion.srt con Claude Code (claude -p)
    npm run reel -- describir <slug> [n]       # qué se ve en cada frase (guía del ilustrador)
    npm run reel -- ilustrar <slug> [n]        # SVG de cada frase a partir de su escena
    npm run reel -- portada <slug> [--texto]   # miniatura 1080×1920 en out/portada-<slug>.png (--texto: solo recompone con el título guardado)
    npm run reel:voz -- <slug>                 # public/<slug>/voz.mp3 con ElevenLabs
    npm run reel:still -- <slug> 12            # fotograma PNG en out/ para revisar
    npm run reel:render -- <slug>              # → out/boba-reel-<slug>.mp4
    npm run reel:todo -- <slug>                # voz + render

    npm run studio                             # vista previa en vivo de todos los Reels
    npm run web                                # portal: idea → guion → ilustraciones → diseño → render

Credenciales de ElevenLabs en `.env`: `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`.

Llamadas a Claude (`pipeline/utils/claude.mjs`): sin MCP ni herramientas; guion, escenas y movimiento con
`sonnet` y esfuerzo bajo (el guion pasó de ~150 s a ~55 s), ilustración con el modelo por defecto.
Se cambia por tarea en `.env`: `REEL_MODELO_GUION=opus`, `REEL_ESFUERZO_ILUSTRAR=high`, etc.

## Perfiles de marca

Cada reel usa un perfil (`"perfil"` en `reel.json`; sin él, `boba`): `perfiles/<id>/perfil.json`. Define el tema,
la audiencia, el idioma y el tono, si el contenido es orgánico (sin venta) o promocional (con llamado a la
acción), las palabras prohibidas y reglas extra, la paleta de las ilustraciones, los colores y el logo del
video, el cierre y la voz de ElevenLabs. Se editan en el portal (`#/perfiles`). Los prompts usan marcadores
(`{{NICHO}}`, `{{IDIOMA}}`, `{{PALETA}}`, `{{REGLAS_TONO}}`…) que llena `pipeline/helpers/perfil-prompt.mjs`, y
la plantilla toma colores y logo del registro. Solo se versiona `perfiles/boba/`; los logos subidos van a
`public/perfiles/<id>/`. La barra del café, sus piezas y la maqueta del POS solo aplican con `catalogoCafe`.

## Movimiento

Cada elemento de la ilustración se mueve según su `data-tipo` (`src/template/escenas/naturales.ts` y
`naturales.json`): árboles, arbustos y pasto se mecen desde la base, los frutos cuelgan como péndulo, los
animales respiran, el vapor sube y las luces pulsan. En el segundo 0 todo está en su lugar. Claude solo
elige qué hace el protagonista (comer, saltar, caer…) y la cámara: `reels/<slug>/movimiento/NN.json`.
Los `NN.ts` de reels antiguos siguen funcionando hasta que se regenere el movimiento de esa frase.

## Estructura del proyecto

    scripts/reel.mjs          CLI: solo despacha comandos (new, guion, voz, still, portada, render, todo, ilustrar, mover)
    pipeline/                 lógica del pipeline, compartida por la CLI y el portal
      repository/             leer y escribir reel.json, guion.srt y el registro de composiciones
      services/               guion, ilustración, movimiento, voz y render
      validators/             tono, variedad, originalidad, srt, svg, movimiento de frase
      helpers/                funciones puras: SRT, slugs, números, catálogo de motivos
      utils/                  procesos hijos, pool en paralelo y rutas
      prompts/                prompts para Claude Code y ejemplos a evitar
    server/                   API del portal (Vite la monta en desarrollo)
      api/                    router, rutas (reels, procesos), SSE y archivos de salida
      jobs/                   trabajos en segundo plano (uno a la vez)
      views/                  modelo de resumen que consume la interfaz
      helpers/                errores HTTP, lectura del body, slug
    web/src/                  portal React
      api/                    cliente de la API por dominio (reels, jobs, urls)
      views/                  lista de Reels
      editor/                 editor de video: EditorShell, Visor, Inspector, timeline/ (pistas) y paneles/
      components/diseno/      formularios del panel Diseño
    src/template/             plantilla Remotion
      escenas/                escenas por familia (cafe, taller), piezas dibujadas y movimiento
      overlays/               subtítulos, etiquetas de datos y cierre
      motivos/                motivos del catálogo

Regla: un archivo que pase de unas 200 líneas se divide por responsabilidad.

## Duración

Claude elige la duración según cuánta información trae la idea: un solo dato → 30–40 s (8–10 frases);
varios datos o una historia con pasos → hasta 90 s (máximo 24 frases). Los límites están en
`pipeline/helpers/duracion.mjs`. En guiones de 11 frases o más, cada escena puede repetirse 3 veces (si no, 2).
`public/audio/musica-suave.wav` dura 92 s para cubrir el máximo (`python3 scripts/musica_suave.py public/audio/musica-suave.wav 92`).

## Tiempos sin números sueltos

En `reel.json`, cualquier tiempo puede ser una referencia a una frase del guion:

    "statAt": { "cue": 5, "offset": 0.1 }    # 0.1 s después de que empieza la frase 5
    "at": { "cue": 2, "offset": 3.1 }, "dur": 2.7   # etiqueta visible 2.7 s desde ese punto

Así, si cambias el guion, las etiquetas siguen a su frase. Números sueltos (`3.5`) también son válidos.
La duración sale del fin de la última frase + 1.1 s, salvo que pongas `"durationSec"`.

## Ajustes de un Reel

- `recording`: `{ "kind": "video", "src": "<slug>/app.mp4", "durationFrames": N, "startAt": s }` con la grabación real (512×1126 o 9:19.5, 30 fps), o `{ "kind": "mock", "screen": "corte-de-caja" }` para la maqueta.
- `voice`: añádelo cuando tengas `voz.mp3` para que suene la voz en off.
- `queue`, `night`, `hookLabel`: escena de la barra.

## Pendientes

- `public/hora-pico/app.mp4` está recortado del Reel anterior: sustitúyelo por la grabación original si la tienes.
- `public/brand/logo.png` salió de un fotograma: reemplázalo por el PNG original del logotipo.
- "Corte de caja" usa una MAQUETA (`src/reels/CorteScreen.tsx`) con cifras de ejemplo. Graba el corte real y cambia `recording` a `"video"`; ajusta las etiquetas a las cifras reales.
- Música: `public/audio/*.wav` son pistas originales generadas por `scripts/musica_suave.py`.
- `guiones/*.srt` son la versión anterior del guion; la fuente ahora es `reels/<slug>/guion.srt`.
