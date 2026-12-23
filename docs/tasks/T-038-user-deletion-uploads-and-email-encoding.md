# T-038 · Fix user deletion, upload error message and email encoding
- Estado: Lista · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-sz8ur2` (asignada por la nube) · Depende de: T-037 · Spec/ADR: —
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
- [ ] Los casos nuevos fallan con el código anterior y pasan con el nuevo.
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja.

## Notas de implementación
_(completar)_

## Resultado
_(completar)_
