# T-052 · Real treatment, medication and studies for the patient
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: T-043, T-044, T-051 · Spec/ADR: [guía de diseño](../../DESIGN.md), [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
«Tratamiento», «Medicación», «Estudios» e «Historia clínica» le mostraban a todo paciente los mismos datos médicos inventados como si fueran suyos (remedios, un diagnóstico de insuficiencia renal, una receta en PDF), y las encuestas «¿Cómo te sentiste?» no se guardaban.

## Objetivo
El paciente ve lo que su médico cargó, y lo que todavía es un ejemplo lo dice.

## Alcance
- Incluye: tratamiento, medicación y estudios (con descarga) desde la API · actividad física y nutrición como ejemplo avisado · piezas de la ficha compartidas entre paciente y doctor (`client/src/Components/PatientRecord/`).
- **No incluye:** mostrarle al paciente su historia clínica: queda como «Próximamente» hasta que el dueño decida si ve las notas de sus consultas · planes reales de ejercicio y comidas (falta en la API).

## Leer antes
- `client/src/Components/PatientRecord/`, `client/src/Components/Patient/Treatment/`

## Tests
- `myRecordPages.test.jsx`, `e2e/tests/patient-record.spec.js` (el recorrido con la API real); los de la ficha que ve el doctor (`patientRecordPages.test.jsx`, `PatientStudy.test.jsx`) pasan sin cambios.

## Criterios de aceptación
- [x] Medicación y tratamientos salen de la API, los actuales primero, con sus estados vacío y de error con «Reintentar».
- [x] El paciente descarga sus estudios y no puede cambiarlos.
- [x] Actividad física y nutrición avisan que son un ejemplo y no una indicación médica.
- [x] Ninguna pantalla del paciente muestra datos médicos inventados sin decirlo.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- Los permisos ya estaban: un paciente puede leer su propia ficha y sus archivos (T-009).
- Se quitaron las encuestas que no guardaban nada y la dependencia `file-saver`, que ya no se usa.
- El plan de ejemplo muestra un solo día y una sola comida: antes todos los días y comidas repetían lo mismo.

## Resultado
- PR: [PR #52](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/52) · Qué cambió: el paciente ve sus datos reales · Tests: 9 más en el front y 1 E2E · Pendientes: historia clínica para el paciente (decisión del dueño)
