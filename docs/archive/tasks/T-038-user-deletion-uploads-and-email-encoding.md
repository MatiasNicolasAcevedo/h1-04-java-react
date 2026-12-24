# T-038 · Fix user deletion, upload error message and email encoding
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-038-users-emails-1798030437` · Depende de: T-037 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
Tres fallas del back sobre las cuentas: `deleteUser` da 500 con un paciente; si falla la subida de una imagen, la respuesta muestra el error interno; y los emails no indican UTF-8, así que las «ñ» y las tildes pueden llegar mal.

## Objetivo
Un admin puede borrar la cuenta de un paciente, un error de subida responde con un mensaje fijo y los emails se leen bien.

## Alcance
- Incluye: `deleteUser` de un paciente · 404 en `/users` cuando el usuario no existe (hoy 500) · mensaje fijo en `addDocumentImages` · UTF-8 en `EmailService`.
- **No incluye:** validar que lo subido sea una imagen, el límite de 50 imágenes, ni avisar si falla un email (backlog).

## Leer antes
- `server/src/main/java/io/justina/server/`: `controllers/UserController.java`, `services/impl/UserServiceImpl.java`, `services/impl/EmailService.java`
- `server/src/test/java/io/justina/server/auth/UserAccessIT.java`

## Tests
- Borrar cada tipo de cuenta contra la base real, sin transacción de test que oculte los errores de la base.
- 404 de cada ruta de `/users`, la subida que falla y un email con «ñ».

## Criterios de aceptación
- [x] Los casos nuevos fallan con el código anterior y pasan con el nuevo.
- [x] `./scripts/verify.sh` pasa y la cobertura no baja.

## Notas de implementación
- `Patient` es quien apunta a `User`: había que borrar el paciente, y no el usuario. Con él se borran, por las cascadas que ya tenía el modelo, su ficha, sus tratamientos, sus recetas y sus turnos.
- **Decisión:** `deleteUser` borra de verdad, como dice su nombre y como ya pasaba con los doctores. Para conservar la historia clínica está `deactivateUser`. Ninguna pantalla usa `deleteUser`.
- El servicio lanzaba `UsernameNotFoundException` y el controller esperaba `UserNotFoundException`: por eso un usuario inexistente daba 500 en todo `/users`.
- **Decisión:** una subida fallida sigue siendo un 400; solo cambia el mensaje. El detalle queda en el log del servidor.
- Se sumó a `AppointmentHoursIT` el caso que pidió la revisión del PR #37 (mover un turno a una hora en que el doctor no atiende).

## Resultado
- PR: [#38](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/38) · Qué cambió: borrar pacientes, 404 en `/users`, mensaje de la subida y UTF-8 en los emails · Tests: 13 más (472 en el back) · Pendientes: ninguno
