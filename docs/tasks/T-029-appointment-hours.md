# T-029 · Free the hour of cancelled appointments and check it when moving one
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `claude/…` (asignada por la nube) · Depende de: T-028 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (toca back y front)

## Por qué
Confirmado contra el back local:
- un turno cancelado sigue ocupando el horario (`createAppointment` responde 409) y vuelve a aparecer en «Turnos» al recargar;
- `updateAppointment` deja mover un turno a un horario ocupado (200): dos turnos a la misma hora;
- «Nuevo turno» no avisa nada si falla la carga de horarios, ni si falla la reserva;
- además, calculaba los horarios ocupados con los datos del inicio de sesión: un horario recién liberado no aparecía hasta recargar.

## Objetivo
Solo los turnos activos ocupan horario, al crear y al modificar, y quien reserva se entera si algo falla.

## Alcance
- Incluye: consultas del repositorio, `createAppointment` y `updateAppointment` (409 con el motivo), las pantallas que listan turnos, «Nuevo turno», y 2 tests que sugirió la revisión del PR #27.
- **No incluye:** partir `NewTurn.jsx`, índice único en la base (backlog), agenda del admin (datos de ejemplo), pantalla para modificar turnos.

## Tests (bugfix: escribir primero y verlos fallar)
1. `AppointmentHoursIT` (8 casos): crear y modificar con el doctor ocupado, el paciente ocupado, un turno cancelado en ese horario y el propio horario.
2. `NewTurn.test.jsx` (5) y `cancelledAppointments.test.jsx` (5).

## Criterios de aceptación
- [x] Con el código anterior fallan 3 de los 8 casos del back y los 10 del front.
- [x] Manual, en 375 y 1280 px contra el back local: un paciente reserva, cancela y vuelve a reservar el mismo horario sin recargar la app.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.

## Notas de implementación
- La API sigue devolviendo los turnos cancelados con `isActive: false`; las pantallas los filtran. «Pacientes» del doctor no: cancelar un turno no debe sacar al paciente de la lista.
- Editar un turno ya cancelado no controla el horario, porque no lo ocupa y ninguna ruta lo reactiva.
- «Nuevo turno» pide los datos una vez por día elegido (antes, dos) y descarta la respuesta si se eligió otro día.

## Resultado
- PR: [#29](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/29) · Qué cambió: ver Alcance · Tests agregados: 20 · Pendientes → backlog: reservas simultáneas; turnos fuera del horario del doctor
