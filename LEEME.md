# Boba & Coffee POS · Reels 9:16 (Remotion)

Cada Reel es una carpeta en `reels/<slug>/`:

    reels/hora-pico/
      reel.json      # diseño, etiquetas, tiempos, grabación, música, cierre
      guion.srt      # el texto y los tiempos de cada frase (fuente de verdad)
    public/hora-pico/  # assets: voz.mp3, app.mp4 (grabación real)

## Flujo (CLI)

    npm run reel -- new <slug>                 # crea reels/<slug>/ con plantilla
    npm run reel:guion -- <slug> "<idea>"      # guion.srt con Claude Code (claude -p)
    npm run reel:voz -- <slug>                 # public/<slug>/voz.mp3 con ElevenLabs
    npm run reel:still -- <slug> 12            # fotograma PNG en out/ para revisar
    npm run reel:render -- <slug>              # → out/boba-reel-<slug>.mp4
    npm run reel:todo -- <slug>                # voz + render

    npm run studio                             # vista previa en vivo de todos los Reels

Credenciales de ElevenLabs en `.env`: `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`.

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
