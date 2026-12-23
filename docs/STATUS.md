# Estado del proyecto
_Actualizado: 2026-12-23 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-029_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Falta lo que lo haría confiable: más tests y la última tarea de la iteración 3. Está planificado en 3 iteraciones cortas y listo para retomar.

## Foco
- Último PR de tarea: [#29](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/29) (T-029); lo revisa un 🧠 con contexto limpio y se mergea con la revisión aprobada y el CI en verde.
- **Antes de deployar en Render**, definir ahí `SEED_DEFAULT_PASSWORD`: sin ella el back no arranca.
- **Próximo paso:** T-020 · Contenerizar la app completa y completar el harness · **ejecuta: 🧠 modelo de frontera**
- **Qué hacer:** abrí una sesión nueva de Claude Code y escribí: «/tarea».

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 404 tests, necesita Docker · client: build ✅, lint ✅, 33 tests |
| CI en main | `ci.yml` corre `verify.sh` y `e2e.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ DB + back + front, 2026-12-22 | login de los 3 roles desde la pantalla, contra el back local |
| Cobertura / E2E | back 74 % de líneas (umbral 24 %) · front 21 % (umbral 4 %) · E2E ✅ 4 tests en escritorio y celular | `./scripts/e2e.sh` · E2E cubre solo el login por rol |
| Dependencias (npm) | 🔴 3 críticas, 9 altas (21 en total) | T-022 bajó de 35 a 14 y T-006 sumó 7, todas de herramientas de test que no llegan a la app · de las críticas, 2 son de Vitest y 1 del servidor de desarrollo de Vite expuesto a la red (no usar `--host`) · 8 altas vienen del chatbot y 1 de React Router: piden versiones mayores → P1 |
| Seguridad | 🟡 sin fallas 🔴 conocidas en el back | permisos por rol en todos los endpoints ([matriz](specs/authorization.md), T-009) · pendiente: un usuario desactivado todavía puede entrar (backlog) · antes resueltos: T-008, T-017, T-023, T-024, T-025, T-026 y T-027 |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](tasks/T-021-stage-closure-and-resume-plan.md) |

## Fase actual
P0 Estabilizar · iteración 3 de 3 en curso · ver [ROADMAP](ROADMAP.md)

## Decisiones pendientes del dueño
Con recomendación, para resolverlas rápido: en una sesión alcanza con «acepto las recomendaciones de STATUS» o con lo que quieras cambiar.

| # | Decisión | Recomendación | Bloquea |
|---|---|---|---|
| 1 | Demo pública (Render + Firebase) | **Suspender el back en Render hasta publicar los arreglos de seguridad de la iteración 1**: esas fallas están en el código que se publica. No se pudo comprobar si sigue activa | nada; es lo más urgente |
| 3 | Variables en Render | Antes de deployar: `SEED_DEFAULT_PASSWORD` nueva; confirmar que `SECRET` no es el valor de `server/.env.example`, que es público; y borrar los logs viejos si se puede, porque guardan contraseñas. Si querés que Render no se duerma: `KEEP_ALIVE_ENABLED=true` (sin ella ya no hay ping) | el deploy |
| 4 | Botones de login demo en producción | Dejarlos ocultos (así quedó). Para mostrarlos: definir `VITE_DEMO_PASSWORD` al compilar, sabiendo que cualquiera la puede leer | nada |
| 5 | Historial del equipo | Copiar al fork las 2 ramas del original como tags (comandos en T-021): hoy la autoría de ~430 commits vive solo allá | nada |
| 6 | Protección de `main` | Completar [T-011](tasks/T-011-owner-branch-protection.md): faltan squash único y marcar como requeridos `verify`, `e2e` y `conventional-title`. Hoy exige 1 aprobación, que no podés darte en tus propios PR: bajarla a 0 | nada |
| 7 | Chatbot (`react-simple-chatbot`) | Quitarlo: está abandonado y arrastra vulnerabilidades | P1 |
| 8 | ADR 0001 y 0003 | Aceptar ambos | P1 |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |
| 10 | Dependabot | Habilitarlo en *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo | los PR semanales de dependencias |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-23 · 🧠 Claude Code · implementó T-029 · un turno cancelado ya no ocupa el horario ni aparece en las pantallas; no se puede mover un turno a un horario ocupado; «Nuevo turno» avisa si algo falla · PR #29
- 2026-12-22 · 🧠 Claude Code · implementó T-028 · la sesión vencida se cierra y lo explica; el login dice qué pasó; el doctor ya no ve pantallas en blanco ni la historia de otro paciente · PR #27
- 2026-12-23 · 🧠 Claude Code · implementó T-010 · el login de los 3 roles se prueba de punta a punta en un navegador, en local y en cada PR · PR #26
- 2026-12-22 · 🧠 Claude Code · implementó T-027 · subir una imagen ya no crea ni modifica archivos en el servidor · PR #25
- 2026-12-22 · 🧠 Claude Code · implementó T-016 · sin sesión, las páginas privadas llevan al inicio en vez de quedar en «Loading...» · PR #24
