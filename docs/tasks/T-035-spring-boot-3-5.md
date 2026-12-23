# T-035 · Upgrade Spring Boot 3.3 to 3.5
- Estado: Lista · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `build/T-035-spring-boot-3-5` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-033, T-034 y que el dueño acepte el [ADR 0003](../adr/0003-upgrade-path-spring-boot.md) (decisión 8 de STATUS) · Spec/ADR: ADR 0003
- Revisa: 🧠 modelo de frontera (seguridad y dependencias) + 👤 dueño

## Por qué
Spring Boot 3.3.1 ya no recibe parches gratuitos de seguridad (ADR 0003). La 3.5 tampoco (su soporte gratuito terminó el 2026-06-30, según el mismo ADR): es el paso intermedio y verificable hacia la 4, que sí los recupera.

## Objetivo
El back corre en la última 3.5.x sin cambios visibles.

## Alcance
- Incluye: Spring Boot 3.5.x, springdoc 2.8.x y jjwt 0.12 o posterior, y los ajustes que pidan.
- **No incluye:** Spring Boot 4, Java 21 como target, Flyway ni quitar dependencias sin uso (tareas aparte).

## Leer antes
- `server/pom.xml` · `server/src/main/java/io/justina/server/config/` (JWT y seguridad)
- Notas de versión de Spring Boot 3.4 y 3.5, y de jjwt 0.12 (confirmar ahí las versiones vigentes)

## Tests
- Los existentes, sin cambiar lo que esperan. Si uno necesita otro resultado, justificarlo en el PR.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.
- [ ] Swagger abre en `/swagger-ui/index.html` y `/v3/api-docs` lista los mismos endpoints que antes.
- [ ] La opción A del README (contenedores) levanta y permite entrar.
- [ ] Versiones al día en `AGENTS.md` §2 y README (Stack y badge), y ADR 0003 en estado Aceptado.

## Notas de implementación
- `testcontainers.version` está fijada en `pom.xml` por Docker 29: ver si la 3.5 ya trae una compatible.

## Resultado
- PR: … · Qué cambió: … · Tests agregados: … · Pendientes: …
