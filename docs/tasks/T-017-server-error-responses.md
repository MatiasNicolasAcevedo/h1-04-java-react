# T-017 · Return 400/404 for validation and unknown routes without leaking internals
- Estado: Hecha · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (a pedido del dueño)
- Fase: P0 Estabilizar
- Rama: `fix/T-017-error-responses` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-001, T-015 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (esfuerzo M y seguridad: fuga de detalles)

## Por qué
`handler/GlobalExceptionHandler.java:23-29` convierte toda excepción no prevista en 500 con `details = ex.getMessage()`: un body inválido en `/v1/api/auth/login` devuelve 500 con el mensaje interno de Spring, y una ruta inexistente (`GET /v1/api/doctors`) devuelve 500 (auditoría §4.3, §4.6).

## Objetivo
Validación inválida → 400 con la lista de campos y mensajes; ruta inexistente → 404; cualquier otro error → 500 **sin** `details` (el detalle va al log).

## Alcance
- Incluye: en `GlobalExceptionHandler`, handlers para `MethodArgumentNotValidException` (400, `errors: [{field, message}]`), `HandlerMethodValidationException` (400) y `NoResourceFoundException` (404); quitar `details` del handler genérico y loguear la excepción con SLF4J; actualizar el caso 5 de `AuthFlowIT` (500 → 400).
- Ojo al loguear: el mensaje de un body inválido o un JSON mal formado contiene lo que mandó la persona (también la contraseña). Para esos casos registrá solo el tipo de error; `SensitiveDataLoggingIT` (T-025) cuida el login inválido.
- **No incluye:** migrar a `ProblemDetail` (backlog P1), quitar los try/catch de los controllers, cambiar mensajes existentes de otros handlers.

## Leer antes
- `server/src/main/java/io/justina/server/handler/GlobalExceptionHandler.java` (todo, ~60 líneas)
- `server/src/test/java/io/justina/server/auth/AuthFlowIT.java` (de T-015)
- docs/TESTING.md §4 (bugfix: primero el test)

## Archivos previstos
- modificar: `GlobalExceptionHandler.java`, `AuthFlowIT.java` · crear: `server/src/test/java/io/justina/server/handler/GlobalExceptionHandlerIT.java`

## Tests (primero, deben fallar)
1. `POST /v1/api/auth/login` con `{"email":"bad","password":"x"}` → 400 y `errors` incluye `email`.
2. `GET /v1/api/doctors` (con token válido) → 404.
3. Un error inesperado → 500 y el JSON **no** tiene `details` (forzarlo con un `@MockBean` de un servicio que lance `RuntimeException`).

## Criterios de aceptación
- [x] Los 3 tests pasan y fallaban antes del cambio (evidencia en el PR).
- [x] `curl -s -X POST localhost:8080/v1/api/auth/login -H 'Content-Type: application/json' -d '{"email":"bad","password":"x"}' -w ' %{http_code}'` termina en ` 400` y no contiene `Validation failed for argument`.
- [x] `./scripts/verify.sh server` verde; cobertura no baja.

## Notas de implementación
- `ErrorResponse` es la interfaz común de los errores de Spring y trae su código: con eso alcanza para 404, 405, 406 y 415, sin un handler por excepción.
- El JSON mal formado también repetía la contraseña en `details`; responde 400.
- El caso 3 usa un controller propio (`GlobalExceptionHandlerTest`) y no `@MockBean`: los controllers reales atrapan todo y el error nunca llega al handler.

## Resultado
- PR: [#23](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/23) · Qué cambió: `GlobalExceptionHandler` · Tests agregados: `GlobalExceptionHandlerIT` (12 casos) y `GlobalExceptionHandlerTest` · Pendientes → ninguno de esta tarea
