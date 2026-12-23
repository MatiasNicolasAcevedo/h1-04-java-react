# T-039 · Show the right patient in the consultation summary
- Estado: Lista · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-sz8ur2` (asignada por la nube) · Depende de: T-028 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
Al terminar una consulta, `QueryCompletion.jsx` muestra siempre «Laura Gomez» y «Consulta por control», sea quien sea el paciente.

## Objetivo
El resumen muestra al paciente de la consulta y su tipo de turno.

## Alcance
- Incluye: nombre, foto y tipo de consulta reales, también al volver desde «Agendar turno» y «Agregar receta» · sin paciente, volver a la lista de turnos, como las demás pantallas del doctor (T-028).
- **No incluye:** guardar las notas, la receta o el próximo turno en la API (backlog).

## Leer antes
- `client/src/Components/Doctor/`: `Consultation/Consultation.jsx`, `QueryCompletion/QueryCompletion.jsx`, `doctorPagesWithoutPatient.test.jsx`
- `client/src/context/DoctorContext.jsx`

## Tests
- Terminar una consulta y ver al paciente; ir a la receta y volver; abrir la pantalla sin paciente.

## Criterios de aceptación
- [ ] Los casos nuevos fallan con el código anterior y pasan con el nuevo.
- [ ] `./scripts/verify.sh` pasa. Capturas en 375 y 1280 px.

## Notas de implementación
_(completar)_

## Resultado
_(completar)_
