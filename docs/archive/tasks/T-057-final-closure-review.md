# T-057 · Final review before publishing v0.1.0
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-uy4c5m` (asignada por la nube) · Depende de: T-056 · Spec/ADR: [ROADMAP](../../ROADMAP.md)
- Revisa: 🧠 sub-agente

## Por qué
`v0.1.0` se preparó en T-032 y nunca se publicó. Desde entonces entraron 24 PR (del #33 al #56), y nadie había recorrido el resultado completo desde un clon nuevo.

## Alcance
- Incluye: levantar la app siguiendo el README, recorrerla con los tres roles, corregir lo chico, poner los documentos al día y dejar lista una sola `v0.1.0`.
- **No incluye:** publicar la versión (la publica el 👤 dueño) · «Historia clínica» del paciente (decisión del dueño) · cambios en el back.

## Qué se corrigió
- La landing decía «Te has suscrito exitosamente» sin guardar el correo: ahora dice que el newsletter llega más adelante.
- «Indicaciones extras» de la receta era obligatorio: ahora es opcional.
- «Un Aplicación» → «Una aplicación», en la landing y en la descarga.
- Documentos: funcionalidades del README, versiones de Vite y React Router, estado de los flujos en TESTING, avance en ROADMAP y líneas viejas del backlog.

## Criterios de aceptación
- [x] La app se levanta en un clon nuevo, con el paso a paso y con contenedores; y con `dev.sh`, que usa `e2e.sh`.
- [x] Un caso completo desde las pantallas: el admin da de alta un médico, la paciente le pide un turno, el doctor atiende, carga un estudio, receta y guarda las notas; la paciente, el admin y el doctor lo ven.
- [x] Las pantallas que abren por su dirección lo hacen sin errores en la consola ni desborde horizontal, en 375 y 1280 px. El caso completo se recorrió en 1280 px, sin errores de la app.
- [x] `verify.sh` y `e2e.sh` pasan.

## Notas de implementación
- En `Recipe.test.jsx` los campos obligatorios que se marcan pasan de 6 a 5, por el campo que ahora es opcional, y un caso nuevo comprueba que la receta se guarda sin él.
- La versión sigue siendo `v0.1.0` y no `v0.2.0`: esa cierra P1, a la que le faltan Java 21, React 19, Vite y Flyway.
- Sin verificar: Windows y macOS, envío real de emails, Cloudinary, dictado por voz y una publicación en un servidor.

## Resultado
- PR: [#57](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/57) · Tests: 2 más en el front · Pendientes: publicar la versión (dueño)
