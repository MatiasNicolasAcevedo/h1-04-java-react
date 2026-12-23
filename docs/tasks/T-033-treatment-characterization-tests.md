# T-033 · Add characterization tests for treatments and prescriptions
- Estado: En curso · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P1 Actualizar
- Rama: `test/T-033-treatment-characterization-tests` (crearla desde `main` actualizado antes del primer commit) · Depende de: — · Spec/ADR: docs/TESTING.md §4
- Revisa: 🤖 agente gratuito (chat nuevo)

## Por qué
Asignar un tratamiento y una receta (flujo crítico 6) solo tiene tests de permisos. T-035 cambia la versión de Spring Boot: primero hay que fijar cómo responde hoy.

## Objetivo
Un test de integración falla si se rompe crear un tratamiento, crear una receta o asociarlos.

## Alcance
- Incluye: `TreatmentFlowIT`, con la API y la base reales.
- **No incluye:** cambiar `src/main`. Si algo parece un bug, el test fija lo actual y se anota en "Notas" y en el backlog.

## Leer antes
- `server/src/test/java/io/justina/server/appointments/AppointmentHoursIT.java` (ejemplo a copiar: usuarios, token y `@Transactional`)
- `server/src/main/java/io/justina/server/controllers/TreatmentController.java` y `MedicalPrescriptionController.java`
- `server/src/main/java/io/justina/server/services/impl/TreatmentServiceImpl.java`

## Archivos previstos
- crear: `server/src/test/java/io/justina/server/treatments/TreatmentFlowIT.java`

## Tests (con el token de `doctor1@doctor.com`)
1. `POST /v1/api/treatments/addTreatmentToPatient`: 201 y el tratamiento queda asociado al paciente en la base.
2. El mismo pedido con un paciente que no existe: fijar el código actual y que no quede un tratamiento suelto en la base (este caso va sin `@Transactional` en el test, que taparía el rollback: `docs/TESTING.md` §3).
3. `POST /v1/api/medical-prescriptions/createMedicalPrescription`: 201 con el medicamento pedido.
4. `PUT /v1/api/treatments/addMedicalPrescription/{id}`: 200 la primera vez; 409 si esa receta ya está en un tratamiento; 404 si no existe. Usar un tratamiento del seed: si se crea en el mismo test `@Transactional`, su lista de recetas es `null` en memoria y responde 500.
5. `GET /v1/api/treatments/getTreatmentById/{id}`: 200, y **500** si no existe (comportamiento actual, **es un bug** ya anotado en el backlog: debería ser 404). Comentario en el test que lo diga.

## Criterios de aceptación
- [ ] `cd server && ./mvnw -q test -Dtest='TreatmentFlowIT'` pasa.
- [ ] Quitar `patient.getTreatments().add(savedTreatment)` y `savedTreatment.setPatient(patient)` de `TreatmentServiceImpl` hace fallar el caso 1 (probar, revertir y contarlo en el PR).
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja.

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: … · Qué cambió: … · Tests agregados: … · Pendientes: …
