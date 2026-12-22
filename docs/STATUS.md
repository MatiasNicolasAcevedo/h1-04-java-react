# Estado del proyecto
_Actualizado: 2026-12-22 · por: 🧠 modelo de frontera (Claude Code) · sesión: cola de tareas, hasta T-022_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Falta lo que lo haría confiable: más tests, CI y cerrar las fallas de seguridad 🔴 que quedan. Está planificado en 3 iteraciones cortas y listo para retomar.

## Foco
- **PRs abiertos: pila #3 → #4 → #5 → #6 → #7 → #8 → #9 → #10 → #11 → #12**, a mergear en ese orden. Superan el máximo de 1, así que **no se toma otra tarea hasta mergearlos**. Al #11 y al #12 les falta la revisión independiente; el #7 y el #8 siguen en borrador.
- **Antes de mergear el #7:** definir `SEED_DEFAULT_PASSWORD` en Render, o suspender el servicio.
- **Próximo paso:** revisar los PR #11 (T-025) y #12 (T-022), uno por sesión · **ejecuta: 🧠 modelo de frontera** (el #12 también lo puede revisar el 🤖)
- **Qué hacer:** abrí una sesión nueva de Claude Code y escribí: «Seguí `docs/agents/reviewer.md` para el PR #11» (y otra para el #12).
- **Después:** mergear la pila; con eso termina la iteración 1. La siguiente tarea es T-013 (🤖), primera de la iteración 2 ([tablero](BACKLOG.md)).

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ❌ esperable | server: 56 tests, necesita Docker · client: build ✅, lint 87 → T-004, T-005, T-018 |
| CI en main | sin CI | → T-007 · el check del título (`pr-title.yml`) da `startup_failure` desde 2026-12-22 sin cambios nuestros: 👤 ver el motivo en GitHub → Actions |
| Levantar en local | ✅ DB + back + front, 2026-12-22 | login de los 3 roles desde la pantalla, contra el back local |
| Cobertura / E2E | back 44 % de líneas (umbral 24 %) · front sin tests · sin E2E | → T-006, T-010 |
| Dependencias (npm) | 🔴 1 crítica, 9 altas (14 en total) | T-022 bajó de 35 a 14 · la crítica es del servidor de desarrollo de Vite expuesto a la red (no usar `--host`) · 8 altas vienen del chatbot y 1 de React Router: piden versiones mayores → P1 |
| Seguridad | 🔴 reproducido 2026-12-22 en local | un paciente ve los datos de todos los pacientes → T-009 · resueltos: registro de admin sin token (T-008), cambio de contraseñas ajenas (T-024), contraseña inicial pública (T-023) y contraseñas en los logs del back (T-025) |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](tasks/T-021-stage-closure-and-resume-plan.md) |

## Fase actual
P0 Estabilizar · iteración 1 de 3 · 9/9, falta mergear · ver [ROADMAP](ROADMAP.md)

## Decisiones pendientes del dueño
Con recomendación, para resolverlas rápido: en una sesión alcanza con «acepto las recomendaciones de STATUS» o con lo que quieras cambiar.

| # | Decisión | Recomendación | Bloquea |
|---|---|---|---|
| 1 | Demo pública (Render + Firebase) | **Suspender el back en Render hasta mergear T-008, T-024, T-023 y T-025**: esas fallas están en el código que se publica. No se pudo comprobar si sigue activa | nada; es lo más urgente |
| 2 | Matriz de permisos por rol | Aceptar la propuesta de [T-009](tasks/T-009-server-role-based-authorization.md) | T-009 (iteración 3) |
| 3 | Contraseñas seed en Render | Definir `SEED_DEFAULT_PASSWORD` con un valor nuevo **antes** de deployar T-008: sin ella el back no arranca | el deploy de T-008 |
| 4 | Botones de login demo en producción | Dejarlos ocultos (así quedó). Para mostrarlos: definir `VITE_DEMO_PASSWORD` al compilar, sabiendo que cualquiera la puede leer | nada |
| 5 | Historial del equipo | Copiar al fork las 2 ramas del original como tags (comandos en T-021): hoy la autoría de ~430 commits vive solo allá | nada |
| 6 | Protección de `main` | Completar [T-011](tasks/T-011-owner-branch-protection.md): faltan squash único y checks requeridos | nada |
| 7 | Chatbot (`react-simple-chatbot`) | Quitarlo: está abandonado y arrastra vulnerabilidades | P1 |
| 8 | ADR 0001 y 0003 | Aceptar ambos | P1 |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-22 · 🧠 Claude Code · implementó T-022 · dependencias del front con parches: 35 → 14 vulnerabilidades, sin cambios visibles · PR #12
- 2026-12-22 · 🧠 Claude Code · implementó T-025 · los logs del back ya no guardan contraseñas, tokens ni datos de pacientes · PR #11
- 2026-12-22 · 🧠 Claude Code · implementó T-023 · cada doctor o paciente nuevo recibe por email su propia contraseña aleatoria · PR #10
- 2026-12-22 · 🧠 Claude Code · implementó T-014 (antes que T-023, sin código en común) · la consola del navegador ya no muestra credenciales ni datos personales · PR #9
- 2026-12-22 · 🧠 Claude Code · implementó T-024 · `/users/**` solo para el propio usuario o un admin · PR #8
