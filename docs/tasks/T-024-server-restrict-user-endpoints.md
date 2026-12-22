# T-024 · Restrict user endpoints to admins and the user themselves
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-024-restrict-user-endpoints` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-008 · Spec/ADR: primeras dos filas de la matriz de [T-009](T-009-server-role-based-authorization.md)
- Revisa: 🧠 modelo de frontera (sesión nueva o sub-agente) + 👤 dueño

## Por qué
🔴 Cualquier usuario autenticado puede tomar la cuenta de otro. Comprobado el 2026-12-22 con un test: con el token de `juan@patient.com`, `PUT /v1/api/users/updateUserPassword/{id del admin}` da 200 y después se entra como admin con la contraseña nueva. Eso esquiva T-008. T-009 espera la matriz del dueño, pero esta parte no depende de ninguna preferencia.

## Objetivo
En `/v1/api/users/**`, cada usuario ve y edita solo lo suyo; un ADMIN, todo.

## Alcance
- Incluye: `@EnableMethodSecurity`; `getAllUsers`, `deleteUser` y `deactivateUser` solo ADMIN; `getUserById`, `updateUser`, `updateUserPassword`, `updateUserEmail`, `updateUserDocument` y `addDocumentImages` para ADMIN o el propio usuario; que un 403 no termine en 500 por el handler genérico.
- **No incluye:** el resto de los recursos (T-009), pedir la contraseña actual al cambiarla, cambiar rutas o respuestas.

## Leer antes
- `server/src/main/java/io/justina/server/controllers/UserController.java` (~185 líneas) · `handler/GlobalExceptionHandler.java` · `server/src/test/java/io/justina/server/auth/AdminRegisterIT.java` (estilo)

## Archivos previstos
- modificar: `SecurityConfig.java`, `UserController.java`, `GlobalExceptionHandler.java`, `docs/ARCHITECTURE.md` (§ Autenticación), `server/AGENTS.md`
- crear: `server/src/test/java/io/justina/server/auth/UserAccessIT.java`

## Tests (primero, deben fallar)
- Paciente cambia la contraseña de otro → 403 y la contraseña no cambia; la propia → 200.
- Cada endpoint "ADMIN o propio" con el id de otro → 403; los tres solo ADMIN con token de paciente → 403.
- ADMIN → permitido.

## Criterios de aceptación
- [x] `UserAccessIT` cubre los 9 endpoints; falla antes del cambio y pasa después.
- [x] Un 403 devuelve 403 y no 500.
- [x] `./scripts/verify.sh server` verde; cobertura no baja.
- [x] El front no cambia: no usa `/v1/api/users/**` (`grep -rn "users/" client/src/services`).

## Notas de implementación
- Tests primero: 10 de 21 casos de `UserAccessIT` fallaban, incluido el cambio de contraseña del admin con el token de un paciente.
- `UserAccess.isSelf` compara por email, porque el usuario autenticado que arma `JwtFilter` no lleva el id. Sirve para las reglas "solo propio" de T-009.
- `GlobalExceptionHandler` responde 403 a `AccessDeniedException`; sin eso, el handler genérico lo convertía en 500.
- `deleteUser` y `deactivateUser` son solo de ADMIN, también sobre la cuenta propia.
- Encontrado de paso (backlog): un usuario desactivado puede seguir iniciando sesión.

## Resultado
- PR: #8 · Qué cambió: `UserController`, `SecurityConfig` (`@EnableMethodSecurity`), `UserAccess`, `GlobalExceptionHandler`, docs · Tests agregados: `UserAccessIT` (21 casos) · Pendientes → backlog: impedir el login de usuarios desactivados
