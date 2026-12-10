# Reels · Boba & Coffee

Reels verticales (1080×1920) hechos con [Remotion](https://www.remotion.dev/). Una idea se convierte en guion,
ilustraciones animadas, voz en off y un MP4 listo para publicar. Claude Code escribe el guion, describe y
dibuja cada escena y decide su movimiento; ElevenLabs pone la voz. Todo se edita en un editor de video local.
Cada reel usa un **perfil de marca**, así la herramienta sirve para cualquier nicho (Boba & Coffee es el primero).

![El editor: panel del guion, preview 9:16, inspector de la frase y línea de tiempo](docs/capturas/editor.jpg)

## El editor

Se abre con `npm run web` en `http://localhost:5173` y ocupa toda la ventana, como un editor de video.

- **Preview 9:16** al centro. Muestra el borrador tal como saldrá en el render, con el movimiento real de
  cada escena, aunque no hayas guardado. Tiene transporte: reproducir, cuadro a cuadro y el timecode.
- **Línea de tiempo** abajo, con playhead y zoom:
  - **Frases**: un clip por frase. Arrastra el clip para moverlo o su borde derecho para cambiar la
    duración. Con «Mover las siguientes» activo, las frases que siguen se recorren solas.
  - **Escenas**: la ilustración de cada frase; un punto verde indica que ya tiene movimiento.
  - **Voz**: la forma de onda de `voz.mp3`, con aviso si ya no coincide con el guion.
  - **Música** y **Marcas** (teléfono, dato, cierre y etiquetas). Clic en una marca para ir a ese momento.
- **Inspector** a la derecha: texto de la frase (avisa si va muy rápido para la voz), inicio y duración,
  imagen y movimiento con su botón de regenerar, motivo y descripción de la escena, insertar y quitar.
  Sin frase seleccionada, muestra el resumen del reel y lo que falta para renderizarlo.
- **Panel lateral** con una pestaña por etapa:
  - **Idea**: escribes la idea y Claude propone el guion; nada cambia hasta que pulsas «Usar este guion».
  - **Guion**: la lista de frases y las acciones en bloque (describir escenas, generar imágenes y movimiento).
  - **Diseño**: fondo, cierre, tiempos clave, etiquetas, dato grande y música.
  - **Audio**: generar la voz y decidir si se usa.
  - **Exportar**: portada, fotograma de control y el MP4 final.
- **Barra de estado** con lo que se está generando; al hacer clic se abre el log, con una columna por cada
  trabajo en paralelo.

![Línea de tiempo: frases, escenas, forma de onda de la voz, música y marcas](docs/capturas/linea-de-tiempo.jpg)

![Exportar: la portada generada a partir del guion y el resumen del reel](docs/capturas/exportar.jpg)

### Atajos

| Tecla | Acción |
| --- | --- |
| Espacio | Reproducir o pausar |
| ← / → | Un cuadro atrás o adelante (con Shift: un segundo) |
| Inicio / Fin | Ir al principio o al final |
| ↑ / ↓ | Frase anterior o siguiente |
| Suprimir | Quitar la frase seleccionada (se deshace con Descartar) |
| ⌘ + / ⌘ − | Acercar o alejar la línea de tiempo |
| ⌘ S | Guardar |
| Esc | Quitar la selección |

Ninguno se activa mientras escribes en un campo.

## Perfiles de marca

Un perfil (`perfiles/<id>/perfil.json`, en el portal en **Perfiles de marca**) dice de qué trata el contenido,
para quién es, en qué idioma y tono se escribe, si es orgánico (enseña sin vender) o promocional (nombra la
marca y cierra con un llamado a la acción), qué palabras no se usan, la paleta de las ilustraciones, y los
colores, el logo y el cierre del video. Claude lo sigue al escribir el guion, describir las escenas, dibujar
y titular la portada; la plantilla toma de ahí colores y logo.

## Cómo se hace un reel

1. **Idea**: describe el gancho, el dato y el cierre. Claude escribe un guion de 30 a 90 s.
2. **Escenas**: Claude describe qué se ve en cada frase, con personajes cuando la frase los nombra.
3. **Imágenes y movimiento**: cada escena se dibuja como SVG y cada elemento se mueve según su tipo
   (árboles que se mecen, vapor que sube, personas que hablan o trabajan).
4. **Voz**: ElevenLabs lee el guion guardado.
5. **Exportar**: portada, fotograma de control y render del MP4.

## Empezar

Requisitos: Node 20 o más reciente, [Claude Code](https://docs.claude.com/en/docs/claude-code) con sesión
iniciada (el pipeline usa `claude -p`) y, para la voz, un `.env` con `ELEVENLABS_API_KEY` y
`ELEVENLABS_VOICE_ID`.

    npm install
    npm run web                      # editor en http://localhost:5173
    npm run reel -- new <slug>       # o crea el reel desde la lista

![Lista de reels](docs/capturas/lista.jpg)

Los reels viven en `reels/<slug>/` (`reel.json` y `guion.srt`) y sus archivos en `public/<slug>/`; ninguno
de los dos se versiona. Los videos y portadas salen en `out/`.

## Estructura

    web/src/editor/      el editor: EditorShell, Visor (preview), Inspector, timeline/ y paneles/
    server/              API local que Vite monta en desarrollo (trabajos con log en vivo por SSE)
    pipeline/            guion, escenas, ilustración, movimiento, voz, portada y render
    src/template/        plantilla Remotion del reel y de la portada
    scripts/reel.mjs     CLI con los mismos pasos que el editor

La CLI completa, las referencias de tiempo por frase y los ajustes de `reel.json` están en
[LEEME.md](LEEME.md).
