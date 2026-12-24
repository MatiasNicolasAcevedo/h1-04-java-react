# T-080 · Dictate the notes with Groq
- Estado: Hecha · Prioridad: P2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P2 Terminar
- Rama: `claude/project-thread-qpwhsd` (asignada por la nube) · Depende de: T-058, T-061 · Spec/ADR: [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
El dueño pidió el 2026-12-24 reconocimiento de voz con Groq, como en otro proyecto suyo. El dictado que había dependía del navegador y no estaba probado: se cortaba en la primera frase, quedaba en «Escuchando...» si algo fallaba, no existía en Firefox y no avisaba que el audio puede salir del navegador.

## Objetivo
El doctor dicta las notas de la consulta y sabe quién recibe el audio. La app funciona completa sin configurar nada.

## Alcance
- Incluye: con `GROQ_API_KEY` en el back, se graba la voz y Groq la pasa a texto · sin clave, sigue el dictado del navegador, corregido · aviso a la vista antes de dictar, en los dos casos · no se puede finalizar la consulta con un dictado a medias · reintentar sin volver a hablar.
- **No incluye:** dictar otros campos (una dosis mal entendida es peligrosa) · texto en vivo mientras se habla · guardar el audio.

## Leer antes
- `client/src/Components/Doctor/Consultation/SpeechRecognition.jsx`, `client/src/hooks/useRecordedDictation.js`
- `server/src/main/java/io/justina/server/services/impl/GroqDictationService.java`

## Tests
- `DictationTest` (contra un servidor local que responde como Groq), `AuthorizationMatrixIT`, `dictation.test.jsx`, E2E «the doctor dictates the notes» (micrófono simulado, grabación real).

## Criterios de aceptación
- [x] Sin clave no sale audio por el back: `getStatus` dice `enabled: false` y `transcribe` responde 503.
- [x] La clave no llega al navegador; ni el audio, ni el texto, ni la clave quedan en los logs.
- [x] Solo un doctor puede dictar (403 para los demás).
- [x] El aviso de quién recibe el audio se lee antes de tocar el botón.
- [x] Salir de la consulta apaga el micrófono y descarta la grabación.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- Modelo `whisper-large-v3`: se equivoca menos que `turbo` (10,3 % contra 12 % de las palabras, según Groq) y cuesta USD 0,111 por hora de audio.
- No se le manda una lista de medicamentos como ayuda (`prompt`): en un silencio, Whisper puede devolverla como si alguien la hubiera dicho. Por lo mismo se descartan los tramos que él mismo marca como silencio.
- Un 401 de Groq se responde como 502: con un 401, el front cerraría la sesión del doctor.
- Una clave con comillas o caracteres invisibles deja el dictado apagado: el cliente HTTP la rechaza con un error que la incluye.
- **Sin probar:** la API real de Groq, porque hace falta una clave del dueño; una voz real; Safari, Firefox y celulares de verdad. Se comprobó hasta la puerta de Groq: Chromium graba, el back reenvía un WebM/Opus válido y el texto vuelve a las notas.

## Resultado
- PR: [PR #63](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/63) · Qué cambió: dictado con Groq, opcional, y el del navegador corregido · Tests: `DictationTest`, `dictation.test.jsx`, permisos y un E2E · Pendientes: probarlo con una clave y una voz reales (👤 dueño)
