# T-026 · Stop writing passwords to the server log
- Estado: Lista · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-026-stop-logging-passwords` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-001 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (sesión nueva o sub-agente) + 👤 dueño

## Por qué
🔴 Cada login escribe el email y la contraseña en claro en el log del back. Se juntan dos cosas: `application.properties` deja el módulo web en DEBUG, que imprime los DTO recibidos, y esos DTO incluyen `password` en su `toString`. Encontrado en la revisión de T-008.

## Objetivo
Ninguna contraseña llega al log, en ningún nivel, y el log normal es INFO.

## Alcance
- Incluye: sacar la contraseña del `toString` de `LoginRequestDTO`, `RegisterRequestDTO` y `UpdatePasswordRequestDTO` (y de `User`, que lleva el hash); niveles de log en INFO por defecto; documentar cómo volver a DEBUG en local (`LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=DEBUG`).
- **No incluye:** perfiles `dev`/`prod`, reemplazar `System.out` por un logger (backlog P1), formato de logs.

## Leer antes
- `server/src/main/resources/application.properties` (L20–25) · los 3 DTO en `dtos/request/` · `entities/User.java` (L14–50)

## Archivos previstos
- modificar: los 3 DTO, `User.java`, `application.properties`, `docs/SETUP.md` (§ Debugging)
- crear: `server/src/test/java/io/justina/server/auth/PasswordLoggingIT.java`

## Tests (primero, deben fallar)
- Con el nivel web en DEBUG, un login y un cambio de contraseña no dejan la contraseña en la salida (`OutputCaptureExtension`).
- `toString()` de los 3 DTO y de `User` no contiene la contraseña ni el hash.

## Criterios de aceptación
- [ ] Los tests fallan antes del cambio y pasan después.
- [ ] En vivo, con la configuración por defecto: tras un login, `grep -c "password=" ` sobre el log da 0.
- [ ] `./scripts/verify.sh server` verde; cobertura no baja.

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Tests agregados: … · Pendientes → nuevas tareas: …
