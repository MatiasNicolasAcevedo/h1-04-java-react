# T-058 · The patient reads their medical history
- Estado: Hecha · Prioridad: P2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: T-052 · Spec/ADR: [guía de diseño](../../DESIGN.md), [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
«Historia clínica» decía «Próximamente» para el paciente, aunque la API ya le permitía leerla. Incluye las notas que el doctor escribe en la consulta, así que el doctor tiene que saberlo antes de escribir.

## Objetivo
El paciente lee su historia clínica completa, y el doctor sabe que lo que escribe lo lee el paciente.

## Alcance
- Incluye: la pantalla del paciente (`/treatment-history`), con la misma lista que ve el doctor · el aviso al doctor donde escribe las notas y antes de guardarlas.
- **No incluye:** fecha y autor de cada entrada (falta en la API, en el backlog) · notas privadas del doctor.

## Leer antes
- `client/src/Components/PatientRecord/HistoryList.jsx`, `client/src/Components/Patient/Treatment/MyHistory.jsx`

## Tests
- `myRecordPages.test.jsx`, `consultationSummary.test.jsx`, `e2e/tests/patient-record.spec.js`; los de la historia que ve el doctor pasan sin cambios.

## Criterios de aceptación
- [x] El paciente ve todas sus entradas, con los saltos de línea del doctor, y sus estados cargando, vacío y error.
- [x] El doctor ve el aviso en «Consulta» y en «Cierre de la consulta».
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- Mostrarla fue una decisión de Claude, avisada al dueño: para volver atrás, basta con quitar el `to` del acceso en `Treatments.jsx`, la ruta y los dos avisos.
- Las notas guardadas antes de este cambio también se ven. No hay nada desplegado, así que solo existen las de ejemplo.

## Resultado
- PR: [PR #58](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/58) · Qué cambió: el paciente lee su historia clínica · Tests: 3 más en el front · Pendientes: fecha y autor de cada entrada (backlog)
