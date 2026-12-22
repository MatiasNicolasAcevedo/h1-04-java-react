# Estado del proyecto
_Actualizado: 2026-12-22 · por: 🧠 modelo de frontera (Claude Code) · sesión: cola de tareas, hasta T-014_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Falta lo que lo haría confiable: más tests, CI y cerrar las fallas de seguridad 🔴 que quedan. Está planificado en 3 iteraciones cortas y listo para retomar.

## Foco
- PR de tarea abierto (máx. 1): ninguno.
- **Antes de deployar en Render**, definir ahí: `SEED_DEFAULT_PASSWORD` (sin ella el back no arranca) y `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=INFO` (si no, el log guarda contraseñas, hasta T-026).
- **Próximo paso:** T-025 · El token identifica al usuario por id y no por email (🔴) · **ejecuta: 🧠 modelo de frontera**
- **Qué hacer:** en Claude Code, sesión nueva y `/tarea`.
- **Después:** T-026 → T-023 → T-022, y ahí termina la iteración 1 ([tablero](BACKLOG.md)).

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ❌ esperable | server: 32 tests, necesita Docker · client: build ✅, lint 87 → T-004, T-005, T-018 |
| CI en main | sin CI | → T-007 · el check del título (`pr-title.yml`) da `startup_failure` desde 2026-12-22 sin cambios nuestros: 👤 ver el motivo en GitHub → Actions |
| Levantar en local | ✅ DB + back + front, 2026-12-22 | login de los 3 roles desde la pantalla, contra el back local |
| Cobertura / E2E | back 34 % de líneas (umbral 24 %) · front sin tests · sin E2E | → T-006, T-010 |
| Dependencias (npm) | 🔴 2 críticas, 23 altas | en octubre: 0 críticas → T-022, el resto en P1 |
| Seguridad | 🔴 reproducido 2026-12-22 en local | un usuario puede llegar a otra cuenta con un token viejo → T-025 · el log guarda contraseñas → T-026 · las cuentas nuevas nacen con una contraseña pública → T-023 · un paciente ve y modifica datos de otros pacientes y doctores → T-009 · resueltos: registro de admin sin token (T-008) y cambio de contraseñas ajenas (T-024) |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](tasks/T-021-stage-closure-and-resume-plan.md) |

## Fase actual
P0 Estabilizar · iteración 1 de 3 · 6/10 · ver [ROADMAP](ROADMAP.md)

## Decisiones pendientes del dueño
Con recomendación, para resolverlas rápido: en una sesión alcanza con «acepto las recomendaciones de STATUS» o con lo que quieras cambiar.

| # | Decisión | Recomendación | Bloquea |
|---|---|---|---|
| 1 | Demo pública (Render + Firebase) | **Suspender el back en Render hasta publicar T-008, T-024, T-025, T-026 y T-023**: esas fallas están en el código que se publica. No se pudo comprobar si sigue activa | nada; es lo más urgente |
| 2 | Matriz de permisos por rol | Aceptar la propuesta de [T-009](tasks/T-009-server-role-based-authorization.md) | T-009 (iteración 3) |
| 3 | Variables en Render | Antes de deployar: `SEED_DEFAULT_PASSWORD` nueva, `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=INFO` y confirmar que `SECRET` no es el valor de `server/.env.example`, que es público | el deploy |
| 4 | Botones de login demo en producción | Dejarlos ocultos (así quedó). Para mostrarlos: definir `VITE_DEMO_PASSWORD` al compilar, sabiendo que cualquiera la puede leer | nada |
| 5 | Historial del equipo | Copiar al fork las 2 ramas del original como tags (comandos en T-021): hoy la autoría de ~430 commits vive solo allá | nada |
| 6 | Protección de `main` | Completar [T-011](tasks/T-011-owner-branch-protection.md): faltan squash único y checks requeridos | nada |
| 7 | Chatbot (`react-simple-chatbot`) | Quitarlo: está abandonado y arrastra vulnerabilidades | P1 |
| 8 | ADR 0001 y 0003 | Aceptar ambos | P1 |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-22 · 🧠 Claude Code · implementó T-014 (antes que T-023, sin código en común) · la consola del navegador ya no muestra credenciales ni datos personales · PR #9
- 2026-12-22 · 🧠 Claude Code · implementó T-024 · `/users/**` solo para el propio usuario o un admin · PR #8
- 2026-12-22 · 🧠 Claude Code · implementó T-008 · registro de admin solo para ADMIN, contraseñas seed por variable; aparecieron T-023 y T-024 · PR #7
- 2026-12-22 · 🧠 Claude Code · implementó T-001 · tests del back con PostgreSQL real, `verify.sh server` en verde, cobertura de base 24 % · PR #6
- 2026-12-22 · 🧠 Claude Code · implementó T-002 · el back lee `server/.env` solo; `dev.sh` probado de punta a punta · PR #5
