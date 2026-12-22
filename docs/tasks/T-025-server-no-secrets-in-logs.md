# T-025 · Keep passwords, tokens and personal data out of the server logs
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-025-no-secrets-in-logs` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-023 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (sesión nueva o sub-agente) + 👤 dueño

## Por qué
🔴 `application.properties` pone `org.springframework.web` en DEBUG en todos los entornos. Con ese nivel Spring escribe cada pedido y cada respuesta: el login deja email y contraseña en los logs del back, también en Render. Encontrado en T-023 y reproducido en local.

## Objetivo
Con la configuración que se publica, ningún pedido deja en los logs contraseñas, tokens ni datos de pacientes.

## Alcance
- Incluye: quitar los tres niveles DEBUG de `application.properties`; que los tests usen esa misma configuración de logs; sacar contraseñas y token de los `toString()`; documentar cómo subir el nivel en local.
- **No incluye:** cambiar `System.out`/`printStackTrace` por un logger (backlog P1), lo que devuelve la API en los errores (T-017), perfiles por entorno (backlog P1).

## Leer antes
- `server/src/main/resources/application.properties` (`# log records`) · `server/src/test/resources/application-test.properties` · `InitialPasswordIT.java` (uso de `CapturedOutput`)

## Archivos previstos
- modificar: `application.properties`, `application-test.properties`, `LoginRequestDTO`, `RegisterRequestDTO`, `UpdatePasswordRequestDTO`, `LoginResponseDTO`, `User`
- crear: `server/src/test/java/io/justina/server/auth/SensitiveDataLoggingIT.java`, `server/src/test/java/io/justina/server/dtos/SensitiveDataToStringTest.java`

## Tests
- `SensitiveDataLoggingIT`: login correcto, incorrecto y con formato inválido, cambio de contraseña, registro de admin, alta y listado de pacientes → nada de eso aparece en los logs.
- `SensitiveDataToStringTest`: los `toString()` no muestran contraseña ni token.

## Criterios de aceptación
- [x] Los tests fallan antes del cambio y pasan después; `./scripts/verify.sh server` verde.
- [x] Con el back levantado en local y la configuración por defecto, los mismos pedidos no dejan contraseñas, tokens ni datos de pacientes en los logs.
- [x] Comprobado en local si `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=INFO` alcanza como medida temporal en Render, e informado al dueño.

## Notas de implementación
- Tests primero: los 12 casos nuevos fallaban. El perfil de test ponía `web` y `security` en INFO, distinto de lo publicado, y por eso ningún test veía la falla: se quitaron esas dos líneas.
- Qué se registraba (18 pedidos a la app levantada en local, buscando valores reconocibles en los logs): contraseñas de login, cambio de contraseña y registro de admin (válidas e inválidas), comienzo del token (Spring lo corta), historia clínica, datos de usuarios y emails. Con el cambio, nada de eso aparece.
- Aparte de DEBUG, había otra fuga en nivel ERROR: al cambiar un email por uno ya usado, PostgreSQL devuelve el valor y Hibernate lo registra. Se evita con `logServerErrorDetail=false`.
- **Medida temporal en Render** (probada en local sobre el código anterior): `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=INFO` cubre las contraseñas de los pedidos normales, los tokens y la historia clínica. Siguen saliendo el email de un login fallido y los parámetros de la URL; se van sumando `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_SECURITY=INFO`. El email repetido solo se corrige con este PR.
- Encontrado en la revisión: con `Accept: application/xml`, `GlobalExceptionHandler` no puede escribir su JSON y `DefaultHandlerExceptionResolver` registraba en WARN el valor rechazado, también con la configuración por defecto. Se sube ese logger a ERROR y se agregan 2 casos al test (fallaban antes).
- Límite: si alguien vuelve a poner `web` en DEBUG, `@ToString.Exclude` tapa las contraseñas válidas, pero no las rechazadas por formato, el token ni los datos de pacientes.

## Resultado
- PR: #11 · Qué cambió: `application.properties`, `toString()` de 4 DTOs y `User`, docs · Tests agregados: `SensitiveDataLoggingIT` (9), `SensitiveDataToStringTest` (5) · Pendientes → la respuesta de error de la API todavía repite la contraseña rechazada a quien la envió: T-017
