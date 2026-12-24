# T-040 · Save the next appointment and the notes of a consultation
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-7fg7rw` (asignada por la nube) · Depende de: T-037, T-039 · Spec/ADR: [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
Al terminar una consulta, el doctor creía haber guardado cosas que se perdían:
- «Agendar turno» mostraba horarios inventados y «Agendar» solo volvía atrás.
- «Enviar» avisaba «Se agendo la proxima cita y se envio la receta exitosamente» sin llamar a la API, y las notas se descartaban.

## Objetivo
El turno y las notas quedan guardados, y el aviso de éxito aparece solo si la API lo confirmó.

## Alcance
- Incluye: elegir tipo, día y hora entre los libres del doctor y del paciente, y crear el turno · guardar las notas como una entrada de la historia clínica · avisar los errores y poder reintentar · escribir notas en navegadores sin dictado (antes, en Firefox, no aparecía el cuadro) · E2E del flujo.
- **No incluye:** la receta (T-041) · turnos con fecha (backlog) · cambios en el back.

## Leer antes
- `client/src/Components/Doctor/`: `Calendar/Calendar.jsx`, `QueryCompletion/QueryCompletion.jsx`, `Consultation/`
- `client/src/Components/Patient/Turn/NewTurn/NewTurn.jsx` (mismo problema, del lado del paciente)

## Tests
- `Calendar.test.jsx`, `consultationSummary.test.jsx`, `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [x] «Agendar» crea el turno en la API; si falla o el horario se ocupó, lo dice y no avisa éxito.
- [x] Solo se ofrecen los días y horas del doctor que ninguno de los dos tiene ocupados.
- [x] Las notas quedan en la historia clínica del paciente atendido; sin notas no se guarda nada ni se avisa que se guardó.
- [x] Si guardar las notas falla, siguen en pantalla para reintentar.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- Alcanzó con los endpoints que ya existían: `createAppointment` y `addMedicalHistory`, ambos permitidos al doctor.
- El botón «Enviar» ahora se llama «Guardar notas y terminar», o «Terminar» si no hay notas.
- Se quitó el almanaque de «Próxima consulta»: los turnos tienen día de la semana y hora, no fecha, y un almanaque hacía pensar lo contrario.
- El turno que se está atendiendo sigue activo, así que su día y hora no se ofrecen. Darlo por atendido necesita una decisión (backlog).
- El paciente puede leer su historia clínica por la API (matriz de permisos), así que también estas notas. Hoy ninguna pantalla del paciente las muestra.
- El límite de 5000 caracteres se avisa antes de salir de la consulta, donde todavía se pueden acortar.
- La revisión encontró que las notas se borraban al salir de la consulta y volver (ya pasaba antes). Ahora se conservan mientras sea la misma consulta, y se olvidan al guardarlas, al abrir otra o al cerrar la sesión.
- Al volver a la consulta antes de que la API responda, la pantalla espera la respuesta: así no se guardan dos veces ni se da por perdido lo guardado.
- El seed no tiene turnos: el E2E crea el suyo por la API, con un doctor y un paciente distintos en escritorio y en celular.

## Resultado
- PR: [#40](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/40) · Qué cambió: el turno y las notas se guardan de verdad · Tests: 18 más en el front y 1 E2E · Pendientes: la receta (T-041)
