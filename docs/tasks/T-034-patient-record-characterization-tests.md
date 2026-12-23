# T-034 · Add characterization tests for the patient record
- Estado: Lista · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P1 Actualizar
- Rama: `test/T-034-patient-record-characterization-tests` (crearla desde `main` actualizado antes del primer commit) · Depende de: — · Spec/ADR: docs/TESTING.md §4
- Revisa: 🤖 agente gratuito (chat nuevo)

## Por qué
La ficha y la historia clínica (flujo crítico 5) solo tienen tests de permisos: nada controla que lo que se guarda sea lo que después se lee.

## Objetivo
Un test de integración falla si la ficha deja de mostrar o de guardar la historia clínica y las patologías.

## Alcance
- Incluye: `PatientRecordIT`, con la API y la base reales.
- **No incluye:** cambiar `src/main`, ni subir archivos (usa Cloudinary). Si algo parece un bug, el test fija lo actual y se anota en "Notas" y en el backlog.

## Leer antes
- `server/src/test/java/io/justina/server/appointments/AppointmentHoursIT.java` (ejemplo a copiar)
- `server/src/main/java/io/justina/server/controllers/PatientController.java` (L71-229)
- `server/src/main/java/io/justina/server/dtos/request/`: `AddMedicalHistoryDTO`, `MedicalHistoryUpdateDTO`, `AddPathologyDTO`, `PathologiesUpdateDTO`

## Archivos previstos
- crear: `server/src/test/java/io/justina/server/patients/PatientRecordIT.java`

## Tests (con el token de `doctor1@doctor.com`)
1. `PUT /v1/api/patients/addMedicalHistory/{id}` suma una entrada sin perder las anteriores, y `GET …/getPatientById/{id}` la devuelve. Este caso va sin `@Transactional` en el test (si no, el `GET` lee la entidad en memoria y no lo guardado) y al final deja la historia como estaba.
2. `PUT …/updateMedicalHistory/{id}` reemplaza la historia.
3. Lo mismo para `addPathology` y `updatePathologies`.
4. Con un paciente que no existe, los cinco responden 404.

## Criterios de aceptación
- [ ] `cd server && ./mvnw -q test -Dtest='PatientRecordIT'` pasa.
- [ ] Quitar el `save` de `addMedicalHistory` en `PatientServiceImpl` hace fallar el caso 1 (probar, revertir y contarlo en el PR).
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja.

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: … · Qué cambió: … · Tests agregados: … · Pendientes: …
