# T-046 · Give appointments a date and an "attended" status
- Estado: En curso · Prioridad: P1 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-ek973q` (asignada por la nube) · Depende de: T-044 · Spec/ADR: [permisos](../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
Un turno era «lunes a las 9», sin semana: el horario quedaba ocupado hasta que alguien lo cancelara, y nadie sabía qué día era la cita. El dueño aprobó sumar fecha y un estado «atendido» (decisión 11, 2026-12-23).

## Objetivo
Cada turno tiene una fecha y un estado (pendiente, atendido o cancelado), y las pantallas de turnos del paciente y del doctor se ordenan por fecha.

## Alcance
- Incluye: fecha y estado en la API · marcar como atendido al terminar la consulta · elegir la fecha en un calendario (paciente y doctor) · agenda del doctor por semana · próximos y anteriores del paciente · tests y E2E.
- **No incluye:** la agenda del admin y «Reagendar» (siguen en el backlog) · turnos de ejemplo · índice único en la base (Flyway) · inicio del paciente y planes de tratamiento.

## Leer antes
- `server/.../services/impl/AppointmentServiceImpl.java`, `client/src/Components/Patient/Turn/`, `client/src/Components/Doctor/Calendar/`

## Tests
- `AppointmentServiceImplTest`, `AppointmentHoursIT`, `AppointmentStatusIT`, `AuthorizationMatrixIT`, los `*.test.jsx` de las pantallas de turnos y `e2e/tests/`.

## Criterios de aceptación
- [ ] Un turno se pide para una fecha: el mismo horario queda libre las demás semanas.
- [ ] La API rechaza una fecha u hora pasada, a más de un año, o en que el doctor no atiende (409).
- [ ] Al terminar la consulta, el turno queda «atendido»; un turno atendido no se puede cancelar ni mover.
- [ ] El paciente ve sus próximos turnos por fecha y, aparte, los anteriores con su estado.
- [ ] El doctor ve su agenda por semana y no puede iniciar la consulta de un turno futuro.
- [ ] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.
