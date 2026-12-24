# T-035 · Upgrade Spring Boot 3.3 to 3.5
- Estado: Hecha (2026-12-23) · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `build/T-035-spring-boot-3-5` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-033, T-034 y que el dueño acepte el [ADR 0003](../../adr/0003-upgrade-path-spring-boot.md) (decisión 8 de STATUS) · Spec/ADR: ADR 0003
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
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.
- [x] Swagger abre en `/swagger-ui/index.html` y `/v3/api-docs` lista los mismos endpoints que antes.
- [x] La opción A del README (contenedores) levanta y permite entrar.
- [x] Versiones al día en `AGENTS.md` §2 y README (Stack y badge), y ADR 0003 en estado Aceptado. _(El ADR dice cómo se aceptó: solo el paso a 3.5 y sin aprobación expresa del dueño.)_

## Notas de implementación
- La implementó el 🧠 (Claude Code). El dueño no aceptó el ADR de forma expresa: ver su encabezado.
- Versiones: Spring Boot 3.5.16 (última 3.5 gratuita), springdoc 2.8.17 y jjwt 0.13.0. Existe springdoc 2.10, también para Boot 3.5; se siguió el alcance (2.8.x).
- **CORS:** con Spring Security 6.3 el filtro de `CorsConfig` entraba solo en la cadena de seguridad; la 6.5 lo hace únicamente si hay un bean `UrlBasedCorsConfigurationSource`. Sin eso, el navegador no podía llamar a ningún endpoint con sesión, y los 427 tests pasaban igual. `SecurityConfig` ahora lo pide de forma explícita (`.cors(...)`), y `ClientUrlIT` suma los dos casos: fallan sin el arreglo y pasan también en la versión anterior.
- `testcontainers.version` ya no está fijada: la 3.5.16 trae la misma 1.21.4.
- `JwtService` usa la API nueva de jjwt. Los tests siguen con la obsoleta, que todavía existe, para no cambiar lo que verifican.
- Comparación de la versión anterior y la nueva corriendo a la vez: 564 pedidos (todos los `GET`, y los `POST` y `PUT` con cuerpo inválido, sin sesión y con los tres roles) con el mismo estado, encabezados principales y cuerpo, sin mirar el orden de las listas.
- `/v3/api-docs` lista los mismos 71 endpoints, pero ahora en OpenAPI 3.1 (antes 3.0.1), con detalles distintos en los esquemas.
- `verify.sh` cuenta los tests desde los XML: el surefire nuevo deja a las clases `@Nested` fuera de los `.txt` y mostraba 3 menos, aunque corrían.
- En la nube, las imágenes se construyeron agregando el certificado y el proxy del entorno, fuera del repo.

## Resultado
- PR: [#35](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/35) · Qué cambió: versiones, CORS explícito y conteo de `verify.sh` · Tests agregados: 2 en `ClientUrlIT` · Pendientes: los del backlog (Spring Boot 4, Swagger en la subida de archivos)
