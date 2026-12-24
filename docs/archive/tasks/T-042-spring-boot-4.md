# T-042 · Upgrade Spring Boot 3.5 to 4.2
- Estado: Hecha (2026-12-23) · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-nwx010` (asignada por la nube) · Depende de: T-035 · Spec/ADR: [ADR 0003](../../adr/0003-upgrade-path-spring-boot.md)
- Revisa: 🧠 modelo de frontera (seguridad y dependencias)

## Por qué
La 3.5 ya no recibe parches gratuitos de seguridad (ADR 0003). La 4.2 es la línea vigente.

## Objetivo
El back corre en Spring Boot 4.2 sin cambios visibles para el front.

## Alcance
- Incluye: Spring Boot 4.2.x, springdoc 3.x (la línea para Boot 4) y los ajustes que pidan (seguridad, Jackson 3, Hibernate 7, Testcontainers 2, starters nuevos).
- **No incluye:** Java 21 como target, Flyway, quitar dependencias sin uso ni cambiar el comportamiento de la API.

## Leer antes
- `server/pom.xml` · `server/src/main/java/io/justina/server/config/` · `server/src/test/java/io/justina/server/IntegrationTest.java`
- [Guía de migración a la 4.0](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) y notas de la [4.1](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) y la [4.2](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)

## Tests
- Los existentes, sin cambiar lo que esperan. Si uno necesita otro resultado, justificarlo en el PR.
- Comparar la versión anterior y la nueva corriendo a la vez, como en T-035: ahí apareció la falla de CORS que los tests no veían.

## Criterios de aceptación
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.
- [x] Mismas respuestas que la versión anterior (estado, encabezados principales y cuerpo).
- [x] Swagger abre en `/swagger-ui/index.html` y `/v3/api-docs` lista los mismos endpoints que antes.
- [x] La opción A del README (contenedores) levanta y permite entrar.
- [x] Versiones al día en `AGENTS.md` §2 y README (Stack y badge), y ADR 0003 al día.

## Notas de implementación
- Versiones: Spring Boot 4.2.1 y springdoc 3.3.0, que se compila contra la 4.2. Sin OpenRewrite: el cambio fue chico y se hizo a mano.
- **Jackson 3:** lee y escribe los enums con `toString()`, y `AvailableHours` lo redefine (Lombok): la API devolvía `AvailableHours.NINE_AM(time=09:00)` y rechazaba `NINE_AM`. Fallaron 29 tests. `spring.jackson.use-jackson2-defaults=true` conserva eso y el resto de los valores anteriores (orden de los campos, `null` en primitivos, texto de más después del JSON).
- **Seguridad:** `AntPathRequestMatcher` ya no existe; las mismas rutas van como texto en `requestMatchers(...)`.
- Se quitó `swagger-models` 2.2.15, que estaba fijado: springdoc trae la versión que necesita, y la vieja chocaba.
- `ServerWakeUpScheduler` usa `RestClient`: `RestTemplate` está marcado para eliminarse.
- Tests: solo cambian tipos e imports (`@MockitoBean`, Testcontainers 2 y el tipo común de los pedidos multipart). Ningún resultado esperado cambió.
- Comparación de la 3.5.16 y la 4.2.1 corriendo a la vez: 4.036 pedidos a los 71 endpoints, sin sesión y con los tres roles (lecturas, escrituras, cuerpos inválidos, CORS, archivos y rutas raras). Sin mirar el orden de las listas, las diferencias son menores y ninguna afecta al front:
  - `TRACE` responde un error con cuerpo JSON.
  - El 413 dice «Content Too Large» en vez de «Payload Too Large».
  - `OPTIONS` suma el encabezado `Accept-Query`.
  - Cambian encabezados de caché y descarga de Swagger.
  - En YAML, que el front no usa, `use-jackson2-defaults` no tiene efecto: los horarios salen como `AvailableHours.NINE_AM(time=09:00)`, enviar `NINE_AM` da 400, las fechas salen como texto y cambia el orden de los campos.
  - La redirección de `/logout`, que el front no usa, ahora es relativa (la encontró la revisión).
  - Cuando faltan varios campos al crear un doctor o un paciente, el mensaje los nombra en otro orden.
- La imagen de producción (`server/Dockerfile`) también compila y arranca, en Java 17. En la nube, las imágenes se construyeron agregando el certificado y el proxy del entorno, fuera del repo.

## Resultado
- PR: [#43](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/43) · Qué cambió: versiones, matchers de seguridad, valores de Jackson y `RestClient` · Tests agregados: ninguno (los existentes detectaron el cambio de Jackson) · Pendientes: los del backlog (Java 21, dependencias sin uso)
