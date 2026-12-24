# Tráiler y demo

Los dos videos de YouTube se arman con un programa, no con un editor: si cambia una pantalla, un texto o la voz, se vuelven a generar. Tarea: [T-064](../docs/tasks/T-064-videos.md).

| Archivo | Qué es |
|---|---|
| [GUION.md](GUION.md) | Los guiones para leer, con los minutos (generado) |
| [youtube/textos.md](youtube/textos.md) | Título, descripción, capítulos y etiquetas para copiar |
| `youtube/trailer.jpg` · `youtube/demo.jpg` | Miniaturas |
| `trailer.json` · `demo.json` | Los guiones: **acá se cambian los textos** (`dialogue` es el subtítulo; `say`, cómo se le escribe a la voz si lo pronuncia mal) |
| `capture.mjs` | Recorre la app con una paciente de ejemplo y guarda cada pantalla |
| `voice.mjs` · `music.mjs` · `render.mjs` | Voz, música, y video con subtítulos |

Los `.mp4` y `.srt` quedan en `videos/build/`, que no se sube al repo.

## Volver a generarlos
Hace falta `ffmpeg`, Python 3 y las dependencias de `client/` y `e2e/` instaladas (`npm ci`). Todo desde la raíz.

1. **Voz**, una sola vez: `pip install kokoro-onnx soundfile` y bajar a una carpeta `kokoro-v1.0.onnx` y `voices-v1.0.bin` de [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
2. **Grabar** (solo si cambió la app): con la base recién creada y vacío el buzón de prueba, levantar todo con `./scripts/dev.sh` y correr `E2E_PASSWORD=<SEED_DEFAULT_PASSWORD de server/.env> node videos/capture.mjs`. Hacerlo un **lunes, miércoles o viernes antes de las 10**: son los días que atiende el doctor de ejemplo, y la consulta se hace en el momento. Otro día, se puede levantar el back con otra fecha (por ejemplo, con `faketime`) y pasarle la misma al navegador: `VIDEO_NOW=2026-12-16T08:05:00-03:00`. Para repetirlo, reiniciar el back: la paciente de ejemplo ya existe.
3. **Leer los guiones:** `KOKORO_DIR=<carpeta> node videos/voice.mjs demo` y `… trailer`.
4. **Armar:** `node videos/render.mjs demo` y `… trailer`. Con `--stills 5,20` dibuja solo esos segundos, para mirar antes.
5. **Lo demás:** `node videos/thumbnails.mjs` y `node videos/guion.mjs`. Si cambiaron los tiempos, corregir los capítulos de `youtube/textos.md`.

## Voz, música y datos
- **Voz:** Kokoro 1.0, voz `ef_dora`, licencia Apache 2.0. Es sintética, gratis y corre en la computadora.
- **Con ElevenLabs:** `ELEVENLABS_API_KEY=<clave> ELEVENLABS_VOICE_ID=<voz> node videos/voice.mjs demo --elevenlabs` (y `trailer`), y después el paso 4. Está escrito pero **sin probar**, porque hace falta una clave. El plan gratis pide nombrar a ElevenLabs en el título y no permite uso comercial.
- **Música:** la genera `music.mjs`; no usa grabaciones de nadie.
- **Datos:** todas las personas son inventadas. En el video la contraseña del email está tapada, y el texto del dictado es de ejemplo.
