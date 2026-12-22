# T-025 · Keep passwords, tokens and personal data out of the server logs
- Estado: En curso · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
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
- [ ] Los tests fallan antes del cambio y pasan después; `./scripts/verify.sh server` verde.
- [ ] Con el back levantado en local y la configuración por defecto, los mismos pedidos no dejan contraseñas, tokens ni datos de pacientes en los logs.
- [ ] Comprobado en local si `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=INFO` alcanza como medida temporal en Render, e informado al dueño.

## Notas de implementación

## Resultado
