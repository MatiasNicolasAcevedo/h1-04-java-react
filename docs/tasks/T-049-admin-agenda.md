# T-049 · Show the real appointments in the admin agenda
- Estado: Hecha · Prioridad: P2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-049-admin-agenda` · Depende de: T-046 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
La primera pantalla del admin mostraba 21 turnos inventados, por día de semana, y en el celular salía vacía los domingos.

## Objetivo
El admin ve los turnos reales de todos los doctores, por fecha, con la misma agenda semanal que usa el doctor.

## Alcance
- Incluye: agenda por semana desde `getAll` · filtro por médico · estados de carga, vacío y error · tests y E2E.
- **No incluye:** cancelar o mover turnos desde el admin · turnos de ejemplo en el seed (backlog) · las demás pantallas del admin.

## Leer antes
- `client/src/Components/Admin/Appointments.jsx`, `client/src/Components/Doctor/Patients/Patients.jsx`

## Tests
- `Appointments.test.jsx`, `appointmentLists.test.jsx` (la agenda del doctor no cambia) y `e2e/tests/patient-appointment.spec.js`.

## Criterios de aceptación
- [x] Se ven los turnos de la API, por fecha y hora, sin los cancelados.
- [x] Se puede elegir un médico; sin elegir, se ven los de todos.
- [x] Si no hay turnos o no se pudieron cargar, lo dice.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- La agenda semanal del doctor pasó a `client/src/helpers/atoms/WeekAgenda.jsx`, y las dos pantallas la usan. Cada una decide cómo se ve un turno.
- El filtro lista solo a los médicos que tienen turnos.
- El detalle que antes se abría aparte ahora está en la misma tarjeta.

## Resultado
- PR: [PR #49](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/49) · Qué cambió: la agenda del admin usa los turnos de la API · Tests: 4 más en el front, y el E2E del turno del paciente ahora lo busca también como admin · Pendientes: turnos de ejemplo (backlog)
