# T-042 · Upgrade Spring Boot 3.5 to 4.2
- Estado: En curso · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-nwx010` (asignada por la nube) · Depende de: T-035 · Spec/ADR: [ADR 0003](../adr/0003-upgrade-path-spring-boot.md)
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
- [ ] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.
- [ ] Mismas respuestas que la versión anterior (estado, encabezados principales y cuerpo).
- [ ] Swagger abre en `/swagger-ui/index.html` y `/v3/api-docs` lista los mismos endpoints que antes.
- [ ] La opción A del README (contenedores) levanta y permite entrar.
- [ ] Versiones al día en `AGENTS.md` §2 y README (Stack y badge), y ADR 0003 al día.

## Notas de implementación

## Resultado
