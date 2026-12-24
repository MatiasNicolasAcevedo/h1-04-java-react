# T-001 · Set up server test infrastructure (Testcontainers + JaCoCo)
- Estado: Hecha · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `test/T-001-server-test-infrastructure` (crearla desde `main` actualizado antes del primer commit) · Depende de: — · Spec/ADR: [ADR 0002](../../adr/0002-testcontainers-postgresql-for-tests.md)
- Revisa: 🧠 modelo de frontera (sesión nueva, o sub-agente si el dueño lo pide) + 👤 dueño

## Por qué
`./scripts/verify.sh server` falla: el único test (`ServerApplicationTests.contextLoads`) necesita una base y variables de entorno (`Cannot load driver class: ${DB_DRIVER_CLASS_NAME}`, auditoría §3). No hay cobertura medida ni un test de integración de referencia para las tareas 🤖.

## Objetivo
`./scripts/verify.sh server` en verde en una máquina limpia con Docker (sin `server/.env`), con JaCoCo midiendo cobertura y un umbral fijado en la línea de base.

## Alcance
- Incluye: dependencias de test (`spring-boot-testcontainers`, `org.testcontainers:postgresql`, `org.testcontainers:junit-jupiter`, versiones del BOM de Boot); configuración de test con valores ficticios; `@ServiceConnection` PostgreSQL 16; plugin JaCoCo (`prepare-agent`, `report`, `check` en `verify`); un `*IT` de referencia (p. ej. `HealthCheckIT`: `GET /v1/api/render/health` → 200 y texto esperado, y login de un usuario seed → 200 con `token`).
- **No incluye:** cambiar código de `src/main` (salvo que sea imprescindible y se justifique), seguridad, versiones de Spring Boot, CI (T-007).

## Leer antes
- `server/pom.xml` (dependencias y `<build>`, ~L31-140)
- `server/src/main/resources/application.properties` (todo, 32 líneas)
- `server/src/test/java/io/justina/server/ServerApplicationTests.java`
- docs/TESTING.md §1, §3, §5 · ADR 0002

## Archivos previstos
- modificar: `server/pom.xml`, `ServerApplicationTests.java`
- crear: `server/src/test/resources/application-test.properties`, `server/src/test/java/io/justina/server/TestcontainersConfiguration.java` (o equivalente), `server/src/test/java/io/justina/server/HealthCheckIT.java`
- docs: `docs/TESTING.md` (archivos de referencia reales), `docs/STATUS.md` (cobertura de base)

## Tests
- `contextLoads` en verde con Testcontainers (cubre el flujo crítico 7: arranque con seed).
- `HealthCheckIT`: health 200; login seed 200 con token; login con contraseña incorrecta 401.

## Pasos sugeridos
1. Agregar dependencias de Testcontainers y el plugin JaCoCo (versión estable actual, ≥ 0.8.12).
2. `application-test.properties`: `DB_DRIVER_CLASS_NAME`, `DB_DIALECT` (PostgreSQL), `SECRET` (Base64 ficticio ≥ 32 bytes), `MAIL_*`, `CLOUDINARY_*` ficticios. `DB_URL/USER/PASSWORD` los pone `@ServiceConnection`.
3. Configuración de test compartida con `@ServiceConnection PostgreSQLContainer("postgres:16-alpine")` y `@ActiveProfiles("test")`.
4. Comprobar que los tests **no** dependen de `server/.env` (correr con y sin ese archivo; ver T-002, que lo importa desde `application.properties`).
5. Medir cobertura (`target/site/jacoco/index.html`), fijar el umbral `LINE` del `check` en la línea de base redondeada hacia abajo.
6. Actualizar TESTING.md (referencias reales) y STATUS.md (cobertura de base).

## Criterios de aceptación
- [x] `./scripts/verify.sh server` → `server: ✅ build ✅ tests (N run, 0 failed, 0 errors, …)` sin `server/.env`.
- [x] `./mvnw -B -q verify` genera `server/target/site/jacoco/jacoco.xml` y falla si la cobertura baja del umbral (probado bajando el umbral a mano y volviendo).
- [x] `HealthCheckIT` cubre health, login OK y login 401.
- [x] TESTING.md y STATUS.md actualizados con la cobertura de base y el umbral.

## Notas de implementación
- **Testcontainers 1.21.4 en lugar de la 1.19.8 de Boot 3.3.1:** con Docker 29 la versión de Boot falla (`client version 1.32 is too old`, reproducido). Se pisa con la propiedad `testcontainers.version`; se puede quitar al subir Spring Boot.
- `@IntegrationTest` junta toda la configuración: si los `*IT` la usan igual, comparten contexto y contenedor (el primero tarda ~25 s; los siguientes, ~1 s).
- Los `*IT` corren con Surefire, en la misma JVM que el resto: `verify.sh` los cuenta y `-Dtest=` funciona sin configurar Failsafe.
- El test de login no copia la contraseña del seed: le pone una propia al admin y `@Transactional` la deshace.
- `ServerWakeUpScheduler` va simulado en los tests porque llama a producción al arrancar. Quitarlo de `IntegrationTest` en T-013.
- Comprobado: con un `server/.env` lleno de valores inválidos los 4 tests pasan igual; subiendo el umbral a 0,99 `verify` falla; si el login responde 200 ante una contraseña incorrecta, `login_returns401_whenPasswordIsWrong` falla.

## Resultado
- PR: #6 · Qué cambió: `pom.xml` (Testcontainers, JaCoCo, `*IT` en Surefire), configuración de test, docs · Tests agregados: `HealthCheckIT` (3) y `contextLoads` en verde · Cobertura de base: 24,3 % de líneas, umbral 24 % · Pendientes → nuevas tareas: —
