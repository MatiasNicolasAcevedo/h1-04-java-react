# T-036 · Fix prescription validation, 404 answers and the 5000 character limit
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-c6fk6k` (asignada por la nube) · Depende de: T-033, T-034 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
Los tests de T-033 y T-034 dejaron a la vista tres fallas del back, anotadas en el backlog.

## Objetivo
Una receta incompleta no se guarda, lo que no existe responde 404 y el límite de 5000 cuenta caracteres.

## Alcance
- Incluye: `@Valid` al crear y editar recetas · 404 al ver, editar o desactivar un tratamiento o una receta inexistente, al crear un tratamiento para un paciente inexistente y al usar un medicamento inexistente · límite de 5000 por entrada en la historia clínica y las patologías (reemplazo y alta del paciente).
- **No incluye:** pasar los errores a `ProblemDetail`, ni las reglas de `TreatmentRequestDTO` (backlog).

## Leer antes
- `server/src/main/java/io/justina/server/controllers/`: `MedicalPrescriptionController`, `TreatmentController`
- `server/src/test/java/io/justina/server/treatments/TreatmentFlowIT.java`

## Tests
- `TreatmentFlowIT`: los dos casos que fijaban el 500 pasan a esperar 404; se suman recetas con campos vacíos, dosis con números y los demás 404.
- `PatientRecordIT`: 5000 caracteres por entrada se aceptan y 5001 no, al reemplazar; al dar de alta se prueba el rechazo de 5001.

## Criterios de aceptación
- [x] `cd server && ./mvnw -q test -Dtest='TreatmentFlowIT,PatientRecordIT'` pasa, y los casos nuevos de error fallan con el código anterior.
- [x] Una receta con dosis como las del seed (`500mg`, `1.2g`) se puede crear y editar.
- [x] `./scripts/verify.sh` pasa y la cobertura no baja.

## Notas de implementación
- **Decisión:** las reglas de la receta existían pero nunca se aplicaban, y prohibían los números. Aplicadas tal cual, `500mg` (así están las del seed) habría dado 400. Ahora la dosis y la frecuencia aceptan letras, números, espacios y `, . : / % ( ) -`; las indicaciones son texto libre, como en los tratamientos.
- El límite es por entrada, igual que en `addMedicalHistory`; el mensaje lo aclara.
- Un 404 en recetas va sin cuerpo, como ya estaba previsto en ese controller.
- Se borraron `TreatmentNotFoundException` y `MedicalPrescriptionNotFoundException`: nadie las lanzaba, y esa era la causa del 500.

## Resultado
- PR: [#36](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/36) · Qué cambió: validación, 404 y límite · Tests: 23 más (452 en el back) · Pendientes: los del backlog
