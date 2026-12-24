# T-002 · Load server/.env automatically on startup
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P0 Estabilizar
- Rama: `chore/T-002-server-load-dotenv` (crearla desde `main` actualizado antes del primer commit) · Depende de: — · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (toca configuración)

## Por qué
`application.properties:1` importa `optional:env.properties` del **classpath**, así que `server/.env` no se lee solo y hay que arrancar con un argumento largo (`-Dspring-boot.run.arguments=--spring.config.import=...`), auditoría §3 y §4.11.

## Objetivo
Desde `server/`, `./mvnw spring-boot:run` (sin argumentos) arranca leyendo `server/.env`.

## Alcance
- Incluye: cambiar la línea 1 de `application.properties`; quitar el argumento largo de `scripts/dev.sh` y de la documentación.
- **No incluye:** renombrar variables, cambiar otros valores de `application.properties`, tocar `Dockerfile` ni el deploy.

## Leer antes
- `server/src/main/resources/application.properties` (L1)
- `scripts/dev.sh` (paso "3. Server", ~L55-60)
- `README.md` § Paso a paso, paso 5 y § Windows

## Archivos previstos
- modificar: `server/src/main/resources/application.properties`, `scripts/dev.sh`, `README.md`, `server/README.md`, `server/AGENTS.md`, `AGENTS.md` (§6 Configuración y §11 Gotchas), `docs/SETUP.md` (§ Cómo se cargan, § IDE, § Debugging)

## Tests
- No hay infraestructura de tests de back todavía (T-001); la verificación es por comando (criterios). No agregar tests.

## Pasos sugeridos
1. Reemplazar la línea 1 por: `spring.config.import=optional:env.properties,optional:file:.env[.properties]` (conserva el import anterior; `file:.env` es relativo a la carpeta desde donde se arranca, `server/`).
2. En `scripts/dev.sh`, dejar solo `./mvnw -q -B spring-boot:run`.
3. En los docs listados, reemplazar el comando largo por `./mvnw spring-boot:run` (Windows: `.\mvnw.cmd spring-boot:run`) y borrar las notas que remiten a T-002.

## Criterios de aceptación
- [x] Con la DB levantada y `server/.env` creado: `cd server && ./mvnw spring-boot:run` arranca y `curl http://localhost:8080/v1/api/render/health` responde `Server is awake and running!`.
- [x] Sin `server/.env` el back sigue arrancando si las variables están exportadas en la shell (`set -a; . ./.env.example; set +a` y luego `./mvnw spring-boot:run`).
- [x] `./scripts/dev.sh` levanta todo y `Ctrl+C` apaga todo.
- [x] `grep -rn "spring-boot.run.arguments" README.md server AGENTS.md docs/SETUP.md scripts` no devuelve resultados (salvo el ejemplo de debugging si se conserva con otro propósito).
- [x] `./scripts/verify.sh` sin regresiones respecto de `main`.

## Notas de implementación
- Probado el 2026-12-22: con `server/.env` y sin argumentos arranca; sin el archivo y con las variables exportadas, también; una variable exportada le gana al archivo.
- `./scripts/dev.sh` completo: levanta en ~13 s con las dependencias ya descargadas, login de los 3 roles desde la pantalla (cierra lo que quedaba de T-003) y `Ctrl+C` libera los puertos 8080, 5173 y 5432.
- `SERVER_PORT` **no** funciona dentro de `server/.env`: Spring solo traduce ese formato para variables del sistema. Para cambiar el puerto hay que exportarla (README, "Problemas frecuentes").
- Para T-001: si existe `server/.env`, ahora los tests también lo leen.
- Fuera del alcance original, una línea: `.claude/worktrees/` en `.gitignore` (carpetas temporales de los sub-agentes revisores).

## Resultado
- PR: #5 · Qué cambió: `application.properties` importa `server/.env`; `dev.sh` y los docs sin el argumento largo · Tests agregados: — (llegan con T-001) · Pendientes → nuevas tareas: —
