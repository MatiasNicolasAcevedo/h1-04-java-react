# Estado del proyecto
_Actualizado: 2026-12-24 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-062_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Tiene permisos por rol, tests en back, front y punta a punta, y CI en cada PR. Los flujos médicos tienen tests en el back, que corre en Spring Boot 4.2.

## Foco
- La fase P0 está cerrada. Su versión, `v0.1.0`, incluye todo hasta el PR #57 y la publica el dueño (decisión 11): si ya está en [Releases](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/releases), sacá esta aclaración. Es un buen punto para pausar: no queda trabajo a medias.
- **No hay nada desplegado** (confirmado por el dueño el 2026-12-22). Para publicar, en un solo Docker o en varios: [DEPLOY](DEPLOY.md).
- **Iteración 7, de cierre:** quitar lo inconcluso, dejar el despliegue resuelto, limpiar el back y los documentos, y sumar landing, manual, dictado por voz e historia clínica del paciente. Después, solo los videos (T-064).
- **Próximo paso:** T-063 · Ordenar los documentos y recortar el backlog · **ejecuta: 🧠 modelo de frontera**
- **Qué hacer:** abrí una sesión nueva de Claude Code y escribí: «/tarea»

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 582 tests, necesita Docker · client: build ✅, lint ✅, 262 tests |
| CI en main | `ci.yml` corre `verify.sh` y `e2e.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ 2026-12-23, siguiendo el README en un clon nuevo, con `dev.sh` y con contenedores (`--profile app`) | con los 3 roles desde la pantalla: alta de un médico, turno, consulta, estudio, receta y lo que ve cada uno después (T-057) |
| Cobertura / E2E | back 82 % de líneas (umbral 24 %) · front 98 % (umbral 4 %) · E2E ✅ 18 tests en escritorio y celular | `./scripts/e2e.sh` · E2E cubre la landing y la página de instalación en 5 anchos, de 320 a 1440 px; el manual y la ayuda que lo abre; el login por rol; el turno, las notas, la receta, los estudios y la ficha del paciente que ve el doctor, y el turno que reagenda; y el turno que pide y cancela el paciente, que también ve el admin; y el tratamiento, la medicación y los estudios y la historia clínica que ve el paciente; y el alta de un paciente por el admin |
| Dependencias (npm) | 🔴 3 críticas, 1 alta (11 en total); sin las de desarrollo, 0 críticas y 1 alta | T-070 bajó de 21 a 11 al quitar el chatbot · de las críticas, 2 son de Vitest y 1 del servidor de desarrollo de Vite expuesto a la red (no usar `--host`) · la alta es de React Router: pide una versión mayor → P1 |
| Seguridad | 🟡 sin fallas 🔴 conocidas en el back | permisos por rol en todos los endpoints ([matriz](specs/authorization.md), T-009) · antes resueltos: T-008, T-017, T-023, T-024, T-025, T-026, T-027 y T-030 |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](tasks/T-021-stage-closure-and-resume-plan.md) |

## Fase actual
P1 Actualizar → `v0.2.0` · P0 cerrada, salvo la protección de `main` (T-011, del dueño) · ver [ROADMAP](ROADMAP.md)

## Decisiones pendientes del dueño
Con recomendación, para resolverlas rápido: en una sesión alcanza con «acepto las recomendaciones de STATUS» o con lo que quieras cambiar.

| # | Decisión | Recomendación | Bloquea |
|---|---|---|---|
| 4 | Botones de login demo en producción | Dejarlos ocultos (así quedó). Para mostrarlos: definir `VITE_DEMO_PASSWORD` al compilar, sabiendo que cualquiera la puede leer | nada |
| 5 | Historial del equipo | Copiar al fork las 2 ramas del original como tags (comandos en T-021): hoy la autoría de ~430 commits vive solo allá | nada |
| 6 | Protección de `main` | Completar [T-011](tasks/T-011-owner-branch-protection.md): faltan squash único y marcar como requeridos `verify`, `e2e` y `conventional-title`. Hoy exige 1 aprobación, que no podés darte en tus propios PR: bajarla a 0 | nada |
| 8 | ADR 0001 (PostgreSQL como única base) | Aceptarlo. El ADR 0003 ya está hecho: tu «continuar» del 2026-12-23 se tomó como un sí a Spring Boot 4. Si no lo querías, se revierte el PR #43 | Flyway |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |
| 10 | Dependabot | Habilitarlo en *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo | los PR semanales de dependencias |
| 11 | Publicar `v0.1.0` | Una sola versión con todo lo actual, sobre el commit del PR #57 en `main`. Reemplaza a la que se había preparado en T-032, que quedó vieja | nada |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-24 · 🧠 Claude Code · implementó T-062 · salen dependencias, clases y una tabla sin uso del back, y los errores de correo se registran sin datos personales · PR #64
- 2026-12-24 · 🧠 Claude Code · implementó T-080 · el doctor dicta las notas con Groq si hay una clave, o con el navegador si no; antes el dictado se cortaba en la primera frase y no avisaba adónde iba el audio. Falta probarlo con una clave y una voz reales · PR #63
- 2026-12-24 · 🧠 Claude Code · implementó T-075 · manual de usuario por rol en `/manual` y en `docs/MANUAL.md`, con capturas que se regeneran solas, y «Ayuda» en cada pantalla · PR #60
- 2026-12-24 · 🧠 Claude Code · implementó T-061 · la app se despliega en un contenedor o en varios, conserva los datos al reiniciar, y en local los emails llegan a un buzón de prueba · PR #62
- 2026-12-24 · 🧠 Claude Code · implementó T-070 · landing y página de instalación nuevas para celular, tablet y computadora; salen los testimonios inventados, las descargas que no existían, el newsletter y el chatbot · PR #61
