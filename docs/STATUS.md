# Estado del proyecto
_Actualizado: 2026-12-24 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-064_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Tiene permisos por rol, tests en back, front y punta a punta, y CI en cada PR. Los flujos médicos tienen tests en el back, que corre en Spring Boot 4.2.

## Foco
- **La app está terminada como producto local:** los 3 roles trabajan con datos reales, en celular y en computadora. No quedan pantallas de muestra. Es un buen punto para pausar.
- **No hay nada desplegado** (confirmado por el dueño el 2026-12-22). Para publicar, en un solo Docker o en varios: [DEPLOY](DEPLOY.md).
- La versión la publica el dueño (decisión 11).
- El tráiler y la demo para YouTube están hechos: [`videos/`](../videos/README.md).
- **Próximo paso:** T-064 · Publicar los dos videos · **ejecuta: 👤 dueño**
- **Qué hacer:** subí los videos a YouTube con los textos de [`videos/youtube/textos.md`](../videos/youtube/textos.md); después abrí una sesión nueva de Claude Code y escribí: «Estos son los enlaces de T-064: …»

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 592 tests, necesita Docker · client: build ✅, lint ✅, 264 tests |
| CI en main | `ci.yml` corre `verify.sh` y `e2e.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ 2026-12-24, en un clon nuevo: README con contenedores, `dev.sh`, un solo Docker y varios (T-085) | los 3 roles, la landing y el manual en 375, 768 y 1280 px, sin desbordes ni errores en la consola · un caso completo, del alta del médico a lo que ve el paciente · respaldo restaurado en las dos formas de desplegar |
| Cobertura / E2E | back 83 % de líneas (umbral 24 %) · front 98 % (umbral 4 %) · E2E ✅ 18 tests en escritorio y celular | `./scripts/e2e.sh` · E2E cubre la landing y la página de instalación en 5 anchos, de 320 a 1440 px; el manual y la ayuda que lo abre; el login por rol; el turno, las notas, la receta, los estudios y la ficha del paciente que ve el doctor, y el turno que reagenda; y el turno que pide y cancela el paciente, que también ve el admin; y el tratamiento, la medicación y los estudios y la historia clínica que ve el paciente; y el alta de un paciente por el admin |
| Dependencias (npm) | 🔴 3 críticas, 1 alta (11 en total); sin las de desarrollo, 0 críticas y 1 alta | T-070 bajó de 21 a 11 al quitar el chatbot · de las críticas, 2 son de Vitest y 1 del servidor de desarrollo de Vite expuesto a la red (no usar `--host`) · la alta es de React Router: pide una versión mayor → P1 |
| Seguridad | 🟡 sin fallas 🔴 conocidas en el back | permisos por rol en todos los endpoints ([matriz](specs/authorization.md), T-009) · antes resueltos: T-008, T-017, T-023, T-024, T-025, T-026, T-027 y T-030 |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](archive/tasks/T-021-stage-closure-and-resume-plan.md) |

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
| 11 | Publicar la versión | Una sola, `v0.1.0`, sobre el último commit de `main` cuando esté todo revisado. No publicar la preparada sobre el PR #57: le falta la iteración 7 | nada |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-24 · 🧠 Claude Code · implementó T-064 · tráiler de 0:42 y demo de 3:15, con guiones, miniaturas y textos para YouTube; se vuelven a generar con los programas de `videos/` · PR #68
- 2026-12-24 · 🧠 Claude Code · implementó T-086 · en la agenda semanal, los días se pueden elegir por voz con el texto que muestran y los títulos siguen un orden; la pantalla se ve igual · PR #67
- 2026-12-24 · 🧠 Claude Code · implementó T-085 · segundo chequeo desde un clon nuevo; el email de bienvenida ya no promete funciones que no existen · PR #66
- 2026-12-24 · 🧠 Claude Code · implementó T-063 · las tareas hechas pasan al archivo y el backlog queda en lo que vale la pena retomar · PR #65
- 2026-12-24 · 🧠 Claude Code · implementó T-062 · salen dependencias, clases y una tabla sin uso del back, y los errores de correo se registran sin datos personales · PR #64
