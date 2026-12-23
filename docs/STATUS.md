# Estado del proyecto
_Actualizado: 2026-12-23 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-032_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Tiene permisos por rol, tests en back, front y punta a punta, y CI en cada PR. Lo que sigue es sumar tests de los flujos médicos y actualizar versiones.

## Foco
- La fase P0 está cerrada y su versión es [`v0.1.0`](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/releases/tag/v0.1.0). Es un buen punto para pausar: no queda trabajo a medias.
- **No hay nada desplegado** (confirmado por el dueño el 2026-12-22). Para volver a publicar: [SETUP](SETUP.md#publicar-opcional).
- **Próximo paso:** T-033 · Tests de tratamientos y recetas · **ejecuta: 🤖 agente gratuito (IntelliJ)** (también la puede tomar el 🧠)
- **Qué hacer:** abrí un chat nuevo del agente de IntelliJ y escribí: «Leé `AGENTS.md` y seguí `docs/agents/implementer.md`». En Claude Code: `/tarea`.

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 409 tests, necesita Docker · client: build ✅, lint ✅, 38 tests |
| CI en main | `ci.yml` corre `verify.sh` y `e2e.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ 2026-12-23, siguiendo el README en un clon nuevo, con `dev.sh` y con contenedores (`--profile app`) | login de los 3 roles desde la pantalla, en los tres casos |
| Cobertura / E2E | back 74 % de líneas (umbral 24 %) · front 21 % (umbral 4 %) · E2E ✅ 4 tests en escritorio y celular | `./scripts/e2e.sh` · E2E cubre solo el login por rol |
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
| 8 | ADR 0001 y 0003 | Aceptar ambos | T-035 (el 0003) y Flyway (el 0001) |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |
| 10 | Dependabot | Habilitarlo en *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo | los PR semanales de dependencias |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-23 · 🧠 Claude Code · cerró la fase P0 (T-032) · criterio de salida comprobado, cola de P1 preparada y versión `v0.1.0` · PR #NN
- 2026-12-23 · 🧠 Claude Code · implementó T-031 · se quitó la dirección de Render: el build pide la de la API, y el CORS y los emails usan `CLIENT_URL` · PR #31
- 2026-12-23 · 🧠 Claude Code · implementó T-020 · la app completa se levanta solo con Docker; `verify.sh` y `dev.sh` completos · PR #28
- 2026-12-23 · 🧠 Claude Code · implementó T-030 · un usuario desactivado ya no puede entrar ni seguir con la sesión abierta; el doble clic en «Confirmar» reserva una sola vez · PR #30
- 2026-12-23 · 🧠 Claude Code · implementó T-029 · un turno cancelado ya no ocupa el horario ni aparece en las pantallas; no se puede mover un turno a un horario ocupado; «Nuevo turno» avisa si algo falla · PR #29
