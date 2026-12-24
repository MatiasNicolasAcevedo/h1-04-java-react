# T-064 · Record the trailer and the demo video
- Estado: Videos hechos; falta que el 👤 los publique y pase los enlaces · Prioridad: P3 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera + 👤 dueño
- Fase: P3 Pulir
- Rama: `claude/project-thread-e2izkk` (asignada por la nube) · Depende de: todo lo demás terminado y revisado dos veces · Spec/ADR: —
- Revisa: 🧠 sub-agente (el PR) + 👤 dueño (los videos)

## Por qué
El dueño quiere mostrar el proyecto en YouTube y en su portfolio, con el estilo de los videos de sus otros proyectos.

## Alcance
- **Tráiler** (30 a 60 segundos): qué problema resuelve, los 3 roles y una frase de cierre con el enlace al repositorio.
- **Demostración general** (3 a 5 minutos): el recorrido completo, con el mismo paciente de punta a punta.
- **No incluye:** cambiar la app. Si al grabar aparece una falla, va a su propia tarea.

## Recorrido sugerido
1. El admin crea la cuenta de un paciente y el email de bienvenida llega al buzón local.
2. El paciente entra con esa contraseña y pide un turno.
3. El doctor lo atiende: dicta las notas, receta, carga un estudio y agenda el próximo turno.
4. El paciente ve su tratamiento, su estudio y su historia clínica, en el celular.
5. Cierre: landing, manual y despliegue en un solo Docker.

## Antes de grabar
- [x] El dueño pasa un enlace o un archivo de los videos que quiere tomar como modelo: DevNotes y Becas.
- [x] El dueño elige la voz: generada, genérica.
- Grabar con la base recién creada y solo con datos de ejemplo. Que no se vean contraseñas, claves ni correos reales.
- Playwright (`e2e/`) puede grabar la pantalla en celular (375 px) y en computadora (1280 px), siempre igual.

## Criterios de aceptación
- [x] Los dos videos se entienden sin sonido (textos o subtítulos en español).
- [x] Título, descripción y miniatura listos para YouTube. Los publica el dueño.
- [ ] README con los enlaces (y el botón «Ver la demostración» de la landing, `Demo.jsx`): cuando estén publicados.

## Notas de implementación
- Todo está en [`videos/`](../../videos/README.md): guiones, textos de YouTube, miniaturas y los programas que graban y arman los videos. Los `.mp4` no se suben al repo: los recibió el dueño por el proyecto.
- Tráiler de 0:42 y demo de 3:15, en 1080p. La demo tiene los subtítulos en la imagen; el tráiler tiene textos en pantalla y un `.srt` para subir.
- La voz es Kokoro (`ef_dora`, libre) y no ElevenLabs: su plan gratis obliga a nombrarla en el título y no permite uso comercial. Se comprobó transcribiendo el audio; falta que la escuche una persona.
- El dictado se ve con una transcripción de ejemplo, avisada en pantalla: no se grabó con una clave de Groq.
- **Falta (👤):** publicar los dos videos y pasar los enlaces. **Después (🧠):** ponerlos en README, `Demo.jsx` y archivar esta tarea.
