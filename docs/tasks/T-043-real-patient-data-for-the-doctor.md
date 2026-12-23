# T-043 · Show the doctor the real data of the patient
- Estado: En curso · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-xulgcv` (asignada por la nube) · Depende de: T-041 · Spec/ADR: [permisos](../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
«Medicación», «Tratamiento» y «Estudios» le mostraban al doctor lo mismo para cualquier paciente («Adherencia - 60%», «Estudio 1 - Sangre»), y el detalle de cada entrada de la historia clínica repetía siempre las mismas «Notas del Médico», con un medicamento y una dosis inventados.

## Objetivo
Esas pantallas muestran lo que la API tiene del paciente atendido, y dicen qué no se registra en lugar de inventarlo.

## Alcance
- Incluye: las cuatro pantallas, desde la ficha y desde la consulta · estados de carga, vacío y error con reintento · quitar los botones que no guardaban nada («Editar», «Continue») · E2E.
- **No incluye:** cambios en el back · subir estudios desde una pantalla · editar o dar de baja recetas y tratamientos · fecha en los turnos (decisión 11 del dueño) · «Transplante cruzado».

## Leer antes
- `client/src/Components/Doctor/PatientRecord/`, `client/src/Components/Doctor/PatientRecords/`
- `server/.../dtos/response/PatientResponseDTO.java`, `PatientController.getPatientFiles`

## Tests
- `patientRecordPages.test.jsx`, `patientServices.test.js`, `doctorPagesWithoutPatient.test.jsx`, `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [ ] Medicación y Tratamiento muestran las recetas y los tratamientos del paciente elegido, y distinguen lo vigente de lo dado de baja.
- [ ] Estudios muestra los archivos guardados en la ficha y permite descargarlos.
- [ ] La historia clínica muestra solo el texto guardado en cada entrada.
- [ ] Sin datos, o si la API falla, la pantalla lo dice; ningún dato es fijo.
- [ ] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.
