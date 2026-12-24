# T-051 · Real home for the patient, and the same look for appointments
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: T-046, T-048 · Spec/ADR: [guía de diseño](../../DESIGN.md)
- Revisa: 🧠 sub-agente

## Por qué
El inicio del paciente mostraba siempre las mismas actividades inventadas (un turno, un remedio, un desayuno) como si fueran suyas, y los días de la semana no hacían nada. Los turnos y la lista de pacientes no usaban las piezas compartidas.

## Objetivo
El paciente ve su próximo turno al entrar, y los turnos se ven igual en todos los roles.

## Alcance
- Incluye: inicio del paciente · menú «Tratamiento» · turnos del paciente (calendario, lista y agendar) · agenda del doctor, lista de pacientes y próxima consulta.
- **No incluye:** las secciones de «Tratamiento» por dentro (tarea siguiente) · «Pre-Consulta» y «Reagendar» (T-050) · agenda del administrador (T-049).

## Leer antes
- `client/src/Components/Patient/HomePatient/HomePaciente.jsx`, `client/src/Components/Patient/Turn/Turns.jsx`

## Tests
- `HomePaciente.test.jsx`, `PatientList.test.jsx`, y los existentes de turnos sin cambios.

## Criterios de aceptación
- [x] El inicio muestra el próximo turno de la API, y sus estados: cargando, sin turnos y error con «Reintentar».
- [x] Lo que se toca mide al menos 40 px.
- [x] Dos pacientes con el mismo nombre aparecen los dos en «Pacientes», y se busca por cualquier parte del nombre, con o sin tildes.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- Los turnos de la agenda del doctor son enlaces (antes, botones): el E2E de la consulta cambia solo ese rol.
- `WeekComponent` queda hasta rehacer «Nutrición», que todavía lo usa.

## Resultado
- PR: [PR #50](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/50) · Qué cambió: inicio con datos reales y turnos con las piezas compartidas · Tests: 8 más en el front · Pendientes: las secciones de «Tratamiento» por dentro
