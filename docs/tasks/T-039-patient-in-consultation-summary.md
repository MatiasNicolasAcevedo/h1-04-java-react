# T-039 · Show the right patient in the consultation summary
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-039-consultation-patient-1798030897` · Depende de: T-028 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
Al terminar una consulta, `QueryCompletion.jsx` muestra siempre «Laura Gomez» y «Consulta por control», sea quien sea el paciente.

## Objetivo
El resumen muestra al paciente de la consulta y su tipo de turno.

## Alcance
- Incluye: nombre, foto y tipo de consulta reales, también al volver desde «Agendar turno» y «Agregar receta» · sin paciente, volver a la lista de turnos, como las demás pantallas del doctor (T-028) · no mostrar las notas del paciente anterior.
- **No incluye:** guardar las notas, la receta o el próximo turno en la API (backlog).

## Leer antes
- `client/src/Components/Doctor/`: `Consultation/Consultation.jsx`, `QueryCompletion/QueryCompletion.jsx`, `doctorPagesWithoutPatient.test.jsx`
- `client/src/context/DoctorContext.jsx`

## Tests
- Terminar una consulta y ver al paciente; ir a la receta y volver; abrir la pantalla sin paciente.

## Criterios de aceptación
- [x] Los casos nuevos fallan con el código anterior y pasan con el nuevo.
- [x] `./scripts/verify.sh` pasa. Capturas en 375 y 1280 px.

## Notas de implementación
- El paciente se guarda en `DoctorContext`, junto con las notas: así no se pierde al pasar por la receta o el calendario.
- Al hacerlo apareció otra falla: si el doctor atendía a un segundo paciente sin escribir notas, el resumen mostraba las del primero. Ahora las notas empiezan vacías en cada consulta, igual que el cuadro de texto.
- La revisión encontró dos formas más de mezclar notas, ya corregidas: saltar en el historial del navegador de una consulta a otra, y salir con el micrófono encendido.
- Al cerrar la sesión se olvidan el paciente y las notas, para que no los vea quien entre después.
- Al recargar la página se vuelve a la lista de turnos: las notas tampoco sobrevivían.

## Resultado
- PR: [#39](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/39) · Qué cambió: paciente, foto, tipo de turno y notas correctos en el resumen · Tests: 8 más (46 en el front) · Pendientes: el resumen, la receta y el turno siguen sin guardarse (backlog)
