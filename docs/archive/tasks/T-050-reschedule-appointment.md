# T-050 · Let the doctor reschedule an appointment
- Estado: Hecha · Prioridad: P2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-050-reschedule` · Depende de: T-046, T-048 · Spec/ADR: [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
«Reagendar», en «Pre-Consulta», solo decía «No disponible». La API ya permitía mover un turno.

## Objetivo
El doctor cambia la fecha y la hora de un turno suyo desde «Pre-Consulta», entre sus horarios libres.

## Alcance
- Incluye: elegir día y hora con el mismo calendario que al agendar · avisos de horario ocupado, turno cancelado o atendido y error · pasar «Pre-Consulta» a las piezas de `docs/DESIGN.md` · tests y E2E.
- **No incluye:** que el paciente mueva su turno · avisarle por email (backlog) · «Motivo de la cita», que todavía muestra los tratamientos (backlog).

## Leer antes
- `client/src/Components/Doctor/PreviousConsultation/`, `client/src/Components/Doctor/Calendar/Calendar.jsx`, `AppointmentServiceImpl.updateAppointment`

## Tests
- `Reschedule.test.jsx`, `Calendar.test.jsx` (sin cambios) y `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [x] Solo se ofrecen horarios libres para el doctor y el paciente; el tipo y la descripción del turno se conservan.
- [x] Después de guardar, la pantalla muestra la fecha nueva, también al recargar o volver.
- [x] Si el horario se ocupó, o el turno se canceló o se atendió mientras tanto, lo dice y no afirma que lo movió.
- [x] Un turno atendido no ofrece «Reagendar»; uno pasado «Sin atender», sí.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- `useBookingHours` (`client/src/hooks/`) carga los horarios para «Próxima consulta» y para reagendar; salió de `Calendar.jsx`, que no cambia su comportamiento.
- La API acepta editar un turno cancelado y lo deja cancelado: la pantalla mira el estado que devuelve antes de decir que lo movió.
- El mensaje de éxito le pide al doctor que avise al paciente, porque la app no manda avisos.
- Se borró `previousConsultation.css`, sin uso.

## Resultado
- PR: [PR #51](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/51) · Qué cambió: «Reagendar» funciona · Tests: 11 más en el front y 1 E2E · Pendientes: aviso al paciente (backlog)
