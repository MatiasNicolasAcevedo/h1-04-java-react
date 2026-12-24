# Estado del proyecto
_Actualizado: 2026-12-24 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-060_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Tiene permisos por rol, tests en back, front y punta a punta, y CI en cada PR. Los flujos médicos tienen tests en el back, que corre en Spring Boot 4.2.

## Foco
- La fase P0 está cerrada. Su versión, `v0.1.0`, incluye todo hasta el PR #57 y la publica el dueño (decisión 11): si ya está en [Releases](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/releases), sacá esta aclaración. Es un buen punto para pausar: no queda trabajo a medias.
- **No hay nada desplegado** (confirmado por el dueño el 2026-12-22). Para volver a publicar: [SETUP](SETUP.md#publicar-opcional).
- **Iteración 7, de cierre:** quitar lo inconcluso, dejar el despliegue resuelto, limpiar el back y los documentos, y sumar landing, manual, dictado por voz e historia clínica del paciente. Después, solo los videos (T-064).
- **Próximo paso:** T-061 · Desplegar en un solo Docker o en varios · **ejecuta: 🧠 modelo de frontera**
- **Qué hacer:** abrí una sesión nueva de Claude Code y escribí: «/tarea»

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 560 tests, necesita Docker · client: build ✅, lint ✅, 234 tests |
| CI en main | `ci.yml` corre `verify.sh` y `e2e.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ 2026-12-23, siguiendo el README en un clon nuevo, con `dev.sh` y con contenedores (`--profile app`) | con los 3 roles desde la pantalla: alta de un médico, turno, consulta, estudio, receta y lo que ve cada uno después (T-057) |
| Cobertura / E2E | back 82 % de líneas (umbral 24 %) · front 77 % (umbral 4 %) · E2E ✅ 12 tests en escritorio y celular | `./scripts/e2e.sh` · E2E cubre el login por rol, y el turno, las notas, la receta, los estudios y la ficha del paciente que ve el doctor, y el turno que reagenda; y el turno que pide y cancela el paciente, que también ve el admin; y el tratamiento, la medicación y los estudios que ve el paciente; y el alta de un paciente por el admin |
| Dependencias (npm) | 🔴 3 críticas, 9 altas (21 en total); sin las de desarrollo, 0 críticas y 9 altas | T-022 bajó de 35 a 14 y T-006 sumó 7, todas de herramientas de test que no llegan a la app · de las críticas, 2 son de Vitest y 1 del servidor de desarrollo de Vite expuesto a la red (no usar `--host`) · 8 altas vienen del chatbot y 1 de React Router: piden versiones mayores → P1 |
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
| 7 | Chatbot (`react-simple-chatbot`) | Quitarlo: está abandonado y arrastra vulnerabilidades | P1 |
| 8 | ADR 0001 (PostgreSQL como única base) | Aceptarlo. El ADR 0003 ya está hecho: tu «continuar» del 2026-12-23 se tomó como un sí a Spring Boot 4. Si no lo querías, se revierte el PR #43 | Flyway |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |
| 10 | Dependabot | Habilitarlo en *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo | los PR semanales de dependencias |
| 11 | Publicar `v0.1.0` | Una sola versión con todo lo actual, sobre el commit del PR #57 en `main`. Reemplaza a la que se había preparado en T-032, que quedó vieja | nada |
| 12 | «Historia clínica» del paciente | Hoy dice «Próximamente». Decidir si ve las notas que el doctor escribe en la consulta | nada |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-24 · 🧠 Claude Code · implementó T-060 · salen de la app las pantallas con datos inventados y los accesos «Próximamente»; «Pre-Consulta» muestra el motivo real del turno · PR_REF
- 2026-12-23 · 🧠 Claude Code · revisó el cierre (T-057) · la app recorrida con los 3 roles desde un clon nuevo; la landing ya no finge una suscripción y las indicaciones extras de una receta son opcionales · PR #57
- 2026-12-23 · 🧠 Claude Code · implementó T-056 · el botón para entrar se ve, la página no encontrada dice cómo seguir y los íconos ya no dependen de internet · PR #56
- 2026-12-23 · 🧠 Claude Code · implementó T-055 · el admin comparte menú y piezas con los demás, y sus listas y altas usan la API; antes eran inventadas y decían que guardaban · PR #55
- 2026-12-23 · 🧠 Claude Code · implementó T-054 · en la ficha del paciente, un doctor ve solo fecha, hora y estado de los turnos con otros doctores; antes también veía el motivo · PR #54
