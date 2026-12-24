# T-053 · Load example appointments on start
- Estado: Hecha · Prioridad: P2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-053-example-appointments` · Depende de: T-046, T-049 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
La base se recrea en cada arranque y no había turnos de ejemplo: quien levantaba la app veía las tres agendas vacías.

## Objetivo
Al levantar el back, cada doctor y cada paciente de ejemplo tiene turnos creíbles alrededor del día de hoy.

## Alcance
- Incluye: loader de turnos (pasados, de hoy y próximos; atendidos, pendientes y uno sin atender) · tests del loader · ajustar los tests que suponían que no había turnos.
- **No incluye:** cambios en las pantallas o en la API · guardar los datos entre arranques (Flyway, backlog).

## Leer antes
- `server/.../data/`, `AppointmentServiceImpl.java`

## Tests
- `DataLoaderAppointmentIT`, `Appointment*IT`, `AuthorizationMatrixIT` y `e2e/tests/`.

## Criterios de aceptación
- [x] Cualquier día en que arranque, los turnos cumplen las reglas de la app: días y horarios del doctor, y nadie en dos turnos a la vez.
- [x] Todos los doctores y pacientes de ejemplo tienen al menos un turno próximo.
- [x] No se repiten si el loader corre dos veces.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.

## Notas de implementación
- La fecha se cuenta en días de atención del doctor (0 = el primero desde hoy). Cada paciente ve a cada doctor siempre a la misma hora: por eso no hay choques, sea cual sea el día.
- Los loaders corren dos veces (Spring y `MasterDataLoader`): si ya hay turnos, este no hace nada.
- `AppointmentHoursIT`, `AppointmentStatusIT` y `AuthorizationMatrixIT` borran primero los turnos del seed, dentro de su transacción. Sus comprobaciones no cambiaron.
- En los E2E, las comprobaciones comparan antes y después, para que un turno de ejemplo no las haga pasar.
- `DataLoaderAppoinment` pasó a llamarse `DataLoaderAppointment`.

## Resultado
- PR: [PR #53](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/53) · Qué cambió: la app arranca con turnos de ejemplo · Tests: 9 más en el back; E2E más estrictos · Pendientes: —
