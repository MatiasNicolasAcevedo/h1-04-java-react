# T-046 · Give appointments a date and an "attended" status
- Estado: Hecha · Prioridad: P1 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera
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
- [x] Un turno se pide para una fecha: el mismo horario queda libre las demás semanas.
- [x] La API rechaza una fecha u hora pasada, a más de un año, o en que el doctor no atiende (409).
- [x] Al terminar la consulta, el turno queda «atendido»; un turno atendido no se puede cancelar ni mover.
- [x] El paciente ve sus próximos turnos por fecha y, aparte, los anteriores con su estado.
- [x] El doctor ve su agenda por semana y no puede iniciar la consulta de un turno futuro.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- **Cambio en la API:** `appointmentDate` ("2026-12-28") reemplaza a `appointmentDay`, y `status` (`SCHEDULED`, `ATTENDED`, `CANCELLED`) a `isActive`. Nuevo `PUT attendAppointment/{id}`. Sin migración: no hay nada desplegado y la base se recrea en cada arranque.
- Un turno pasado que nadie marcó sigue `SCHEDULED`; las pantallas lo muestran como «Sin atender». El doctor todavía puede iniciar esa consulta y dejarlo atendido.
- «Terminar» guarda primero las notas y después marca el turno. Si falla lo segundo, el reintento no repite las notas. Si el paciente canceló mientras tanto, avisa y deja salir.
- `APP_TIME_ZONE` (por defecto, Buenos Aires) decide qué día es: un servidor en UTC cambia de día a las 21 h de Argentina.
- `AppointmentPicker` y `MonthCalendar` (`client/src/helpers/atoms/`) son los mismos para el paciente y el doctor, cada uno con su color; reemplazan a dos calendarios que no elegían nada. Solo se pueden tocar los días con horarios libres.
- «Modificar turno» del paciente solo decía «No disponible»: se quitó (backlog).
- `e2e.sh` elige una zona horaria en la que son las 3 de la mañana, para que los turnos de hoy se puedan reservar a cualquier hora del día en que corra. En los tests del front, `fixToday()` fija la fecha.

## Resultado
- PR: [PR #46](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/46) · Qué cambió: los turnos tienen fecha y estado · Tests: 23 más en el back, 23 en el front y 1 E2E · Pendientes: agenda del admin, «Reagendar» y turnos de ejemplo (backlog)
