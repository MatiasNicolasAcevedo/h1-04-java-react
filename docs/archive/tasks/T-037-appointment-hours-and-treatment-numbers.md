# T-037 · Reject appointments outside the doctor's schedule and accept numbers in treatments
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-sz8ur2` (asignada por la nube) · Depende de: T-029, T-036 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
La API guardaba turnos en días u horas en que el doctor no atiende (la pantalla no los ofrece, pero nada lo impedía). Y un tratamiento con números en las indicaciones se podía crear, pero no editar.

## Objetivo
Un turno solo se guarda en un día y una hora en que el doctor atiende. Lo que se puede escribir al crear un tratamiento también se puede editar.

## Alcance
- Incluye: control de `workdays` y `schedule` al crear y al mover un turno · mismas reglas al crear y al editar un tratamiento.
- **No incluye:** índice único en la base para dos pedidos simultáneos, ni cambios de pantallas.

## Leer antes
- `server/src/main/java/io/justina/server/services/impl/AppointmentServiceImpl.java`
- `server/src/main/java/io/justina/server/dtos/request/`: `CreateTreatmentDTO`, `TreatmentRequestDTO`

## Tests
- `AppointmentHoursIT`: crear en un día o en una hora en que no atiende; mover a otro día o a otro doctor; editar sin mover.
- `TreatmentFlowIT`: números y símbolos al crear y al editar.

## Criterios de aceptación
- [x] `cd server && ./mvnw -q test -Dtest='AppointmentHoursIT,TreatmentFlowIT'` pasa, y los casos nuevos de error fallan con el código anterior.
- [x] Un turno que no cambia de doctor, día ni hora se puede editar aunque el doctor ya no atienda ese día.
- [x] `./scripts/verify.sh` pasa y la cobertura no baja.

## Notas de implementación
- **Decisión:** responde 409, igual que un horario ocupado, con otro mensaje. «Nuevo turno» ya trata el 409: avisa y vuelve a cargar los horarios.
- **Decisión:** un turno cancelado se puede editar sin este control, como ya pasaba con los horarios ocupados.
- **Decisión:** el nombre del tratamiento acepta los mismos caracteres que la dosis de una receta (T-036); las indicaciones son texto libre.

## Resultado
- PR: [#37](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/37) · Qué cambió: control de días y horas del doctor, y reglas de los tratamientos · Tests: 7 más (459 en el back) · Pendientes: ninguno
