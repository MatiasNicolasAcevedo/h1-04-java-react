# Estado del proyecto
_Actualizado: 2026-12-22 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-003, T-002 y T-001_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Falta lo que lo haría confiable: más tests, CI y cerrar dos fallas de seguridad 🔴. Está planificado en 3 iteraciones cortas y listo para retomar.

## Foco
- PR de tarea abierto (máx. 1): ninguno.
- **Próximo paso:** T-008 · Registro de admin solo para admins (🔴) · **ejecuta: 🧠 modelo de frontera**
- **Qué hacer:** en Claude Code, sesión nueva y `/tarea`.
- **Después:** T-014 → T-022, y ahí termina la iteración 1 ([tablero](BACKLOG.md)).

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ❌ esperable | server: 4 tests, necesita Docker · client: build ✅, lint 87 → T-004, T-005, T-018 |
| CI en main | sin CI | → T-007 · el check del título (`pr-title.yml`) da `startup_failure` desde 2026-12-22 sin cambios nuestros: 👤 ver el motivo en GitHub → Actions |
| Levantar en local | ✅ DB + back + front, 2026-12-22 | login de los 3 roles desde la pantalla, contra el back local |
| Cobertura / E2E | back 24 % de líneas (umbral 24 %) · front sin tests · sin E2E | → T-006, T-010 |
| Dependencias (npm) | 🔴 2 críticas, 23 altas | en octubre: 0 críticas → T-022, el resto en P1 |
| Seguridad | 🔴 reproducido 2026-12-22 en local | cualquiera crea un ADMIN sin token y las contraseñas seed son públicas → T-008 · un paciente lista a todos los usuarios y pacientes → T-009 |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](tasks/T-021-stage-closure-and-resume-plan.md) |

## Fase actual
P0 Estabilizar · iteración 1 de 3 · 3/6 · ver [ROADMAP](ROADMAP.md)

## Decisiones pendientes del dueño
Con recomendación, para resolverlas rápido: en una sesión alcanza con «acepto las recomendaciones de STATUS» o con lo que quieras cambiar.

| # | Decisión | Recomendación | Bloquea |
|---|---|---|---|
| 1 | Demo pública (Render + Firebase) | **Suspender el back en Render hasta mergear T-008**: la falla de ADMIN está en el código que se publica. No se pudo comprobar si sigue activa | nada; es lo más urgente |
| 2 | Matriz de permisos por rol | Aceptar la propuesta de [T-009](tasks/T-009-server-role-based-authorization.md) | T-009 (iteración 3) |
| 3 | Contraseñas seed en Render | Definir `SEED_DEFAULT_PASSWORD` nueva al mergear T-008 | el deploy de T-008 |
| 4 | Botones de login demo | Conservarlos, con la contraseña en una variable | nada (T-008 ya asume esto) |
| 5 | Historial del equipo | Copiar al fork las 2 ramas del original como tags (comandos en T-021): hoy la autoría de ~430 commits vive solo allá | nada |
| 6 | Protección de `main` | Completar [T-011](tasks/T-011-owner-branch-protection.md): faltan squash único y checks requeridos | nada |
| 7 | Chatbot (`react-simple-chatbot`) | Quitarlo: está abandonado y arrastra vulnerabilidades | P1 |
| 8 | ADR 0001 y 0003 | Aceptar ambos | P1 |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-22 · 🧠 Claude Code · implementó T-001 · tests del back con PostgreSQL real, `verify.sh server` en verde, cobertura de base 24 % · PR #6
- 2026-12-22 · 🧠 Claude Code · implementó T-002 · el back lee `server/.env` solo; `dev.sh` probado de punta a punta · PR #5
- 2026-12-22 · 🧠 Claude Code · implementó T-003 · URL de la API configurable; login desde la pantalla en local · PR #4
- 2026-12-22 · 🧠 Claude Code · cerró la etapa (T-021) · fork confirmado, hallazgos reverificados, cola en 3 iteraciones, atajos `/estado` `/tarea` `/revisar`, `verify.sh` sin falso ✅ · PR #3 (incluye el #2)
- 2026-10-10 · 🧠 Claude Code · implementó T-019 · docs y protocolos alineados con v3 (ejecutores, traspasos, sin `gh`), T-020 especificada · PR #2 (cerrado: entró con el #3)
