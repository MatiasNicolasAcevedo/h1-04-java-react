# Estado del proyecto
_Actualizado: 2026-12-23 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-043_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Tiene permisos por rol, tests en back, front y punta a punta, y CI en cada PR. Los flujos médicos tienen tests en el back, que corre en Spring Boot 3.5.

## Foco
- La fase P0 está cerrada y su versión es [`v0.1.0`](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/releases/tag/v0.1.0). Es un buen punto para pausar: no queda trabajo a medias.
- **No hay nada desplegado** (confirmado por el dueño el 2026-12-22). Para volver a publicar: [SETUP](SETUP.md#publicar-opcional).
- **Próximo paso:** decidir si se pasa a Spring Boot 4 (decisión 8): la 3.5 ya no recibe parches gratuitos de seguridad · **ejecuta: 👤 dueño**
- **Qué hacer:** abrí una sesión nueva de Claude Code y escribí: «Acepto el ADR 0003, prepará la tarea de Spring Boot 4». Si preferís esperar: «Prepará la iteración 7 desde el backlog de `docs/BACKLOG.md`»; lo primero sería cargar estudios, porque hoy ninguna pantalla los sube.

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 472 tests, necesita Docker · client: build ✅, lint ✅, 102 tests |
| CI en main | `ci.yml` corre `verify.sh` y `e2e.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ 2026-12-23, siguiendo el README en un clon nuevo, con `dev.sh` y con contenedores (`--profile app`) | login de los 3 roles desde la pantalla, en los tres casos |
| Cobertura / E2E | back 81 % de líneas (umbral 24 %) · front 31 % (umbral 4 %) · E2E ✅ 7 tests en escritorio y celular | `./scripts/e2e.sh` · E2E cubre el login por rol, y el turno, las notas, la receta y la ficha del paciente que ve el doctor |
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
| 8 | ADR 0001, y ADR 0003 para Spring Boot 4 | Aceptar ambos. El paso a 3.5 del ADR 0003 ya se hizo (T-035): se tomó como incluido en tu autorización del 2026-12-23 de seguir con todo, sin una aprobación expresa. Si no lo querías, se revierte el PR #35 | Flyway (el 0001) y Spring Boot 4 (el 0003) |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |
| 10 | Dependabot | Habilitarlo en *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo | los PR semanales de dependencias |
| 11 | Turnos con fecha | Sumarles fecha y un estado «atendido»: hoy son «lunes a las 9», sin semana, y el horario queda ocupado hasta que alguien cancele el turno | la agenda real del doctor y del paciente |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-23 · 🧠 Claude Code · implementó T-043 · «Medicación», «Tratamiento», «Estudios» y la historia clínica le muestran al doctor los datos del paciente; antes eran inventados · PR #42
- 2026-12-23 · 🧠 Claude Code · implementó T-041 · la receta del doctor se guarda en un tratamiento del paciente; antes solo lo decía · PR #41
- 2026-12-23 · 🧠 Claude Code · implementó T-040 · el doctor agenda el próximo turno y guarda las notas de verdad; antes el aviso de éxito era falso · PR #40
- 2026-12-23 · 🧠 Claude Code · implementó T-039 · el resumen de la consulta muestra al paciente atendido y ya no las notas del anterior · PR #39
- 2026-12-23 · 🧠 Claude Code · implementó T-038 · un admin puede borrar la cuenta de un paciente; los emails llegan bien con «ñ» y tildes; un usuario inexistente da 404 · PR #38
