# T-054 · Hide what the appointments with other doctors are about
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-054-patient-appointments-privacy` · Depende de: T-009, T-046 · Spec/ADR: [docs/specs/authorization.md](../../specs/authorization.md) (nota 3)
- Revisa: 🧠 sub-agente

## Por qué
La ficha del paciente le daba a cualquier doctor el tipo y el motivo de los turnos del paciente con otros doctores. Los turnos pedidos por paciente (`getByPatientId`) ya se limitaban a los propios.

## Objetivo
De los turnos con otros doctores, un doctor ve solo fecha, hora y estado.

## Alcance
- Incluye: todas las respuestas con la ficha del paciente (verla, listarlas, y editar historia y patologías).
- **No incluye:** cambios en las pantallas · lo que ven el admin y el paciente, que sigue igual.

## Leer antes
- `PatientController.java`, `PatientResponseDTO.java` · `client/src/hooks/useBookingHours.js` (usa esos horarios para agendar)

## Tests
- `AuthorizationMatrixIT`

## Criterios de aceptación
- [x] Un doctor no recibe el tipo, el motivo ni el id de los turnos con otros doctores, por ningún endpoint de la ficha.
- [x] Recibe completos los suyos, y la fecha, la hora y el estado de todos.
- [x] El admin y el propio paciente ven lo mismo que antes.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.

## Notas de implementación
- La matriz de T-009 no define este caso: los turnos son «propios», pero la ficha es completa. Se eligió lo más restrictivo que no rompe pantallas; el dueño puede cambiarlo.
- Los turnos ajenos se reemplazan por una copia con esos tres campos; el resto va en `null`.

## Resultado
- PR: [PR #54](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/54) · Qué cambió: un doctor ya no ve el motivo de los turnos con otros doctores · Tests: 7 más en el back · Pendientes: —
