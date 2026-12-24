# T-043 · Show the doctor the real data of the patient
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-xulgcv` (asignada por la nube) · Depende de: T-041 · Spec/ADR: [permisos](../../specs/authorization.md)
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
- `patientRecordPages.test.jsx`, `doctorPagesWithoutPatient.test.jsx`, `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [x] Medicación y Tratamiento muestran las recetas y los tratamientos del paciente elegido, y distinguen lo vigente de lo dado de baja.
- [x] Estudios muestra los archivos guardados en la ficha y permite descargarlos.
- [x] La historia clínica muestra solo el texto guardado en cada entrada.
- [x] Sin datos, o si la API falla, la pantalla lo dice; ningún dato es fijo.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- `PatientRecordPage` reúne lo común: paciente elegido, carga, error con reintento y encabezado. Cada pantalla solo dice qué pedir y cómo mostrarlo.
- Una receta cuenta como «anterior» si se dio de baja ella o su tratamiento.
- La API no guarda adherencia, alimentación ni actividad física; tampoco fecha ni autor de cada entrada de la historia, ni nombre, fecha o tipo de los archivos. Las pantallas lo dicen.
- La historia clínica mostraba además, en cada entrada, la primera receta del primer tratamiento, que no tiene relación con ella: se quitó. También «Paciente en tratamiento» en la ficha, que era fijo.
- Los archivos solo se descargan, no se abren dentro de la app: la API no controla qué se sube. El tipo sale de los primeros bytes.
- Se borraron los componentes, estilos e imágenes que quedaron sin uso.

## Resultado
- PR: [#42](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/42) · Qué cambió: las cuatro pantallas muestran datos reales · Tests: 24 más en el front y 1 E2E · Pendientes: cargar estudios desde una pantalla (backlog)
