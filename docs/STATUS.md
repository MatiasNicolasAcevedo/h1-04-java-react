# Estado del proyecto
_Actualizado: 2026-12-22 · por: 🧠 modelo de frontera (Claude Code) · sesión: T-006_

## En una línea
MVP de hackatón (fork personal del repo del equipo) que compila y corre en local con PostgreSQL. Falta lo que lo haría confiable: más tests y cerrar las fallas de seguridad 🔴 que quedan. Está planificado en 3 iteraciones cortas y listo para retomar.

## Foco
- Último PR de tarea: [#21](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/21) (T-006); lo revisa un 🧠 con contexto limpio y se mergea con la revisión aprobada y el CI en verde.
- **Antes de deployar en Render**, definir ahí `SEED_DEFAULT_PASSWORD`: sin ella el back no arranca.
- **Próximo paso:** T-016 · `PrivateRoute` redirige sin sesión · **ejecuta: 🤖 agente gratuito (IntelliJ)** (o 🧠, si sigue en Claude Code)
- **Qué hacer:** abrí un chat nuevo del agente de IntelliJ y escribí: «Leé `AGENTS.md` y seguí `docs/agents/implementer.md`» (en Claude Code: «/tarea»).

## Salud
| Check | Estado | Nota |
|---|---|---|
| verify.sh | server ✅ · client ✅ | server: 75 tests, necesita Docker · client: build ✅, lint ✅, 2 tests |
| CI en main | `ci.yml` corre `verify.sh` en cada push a `main` y cada PR | resultado actual: badge del README · los checks todavía no son obligatorios → 👤 T-011 |
| Levantar en local | ✅ DB + back + front, 2026-12-22 | login de los 3 roles desde la pantalla, contra el back local |
| Cobertura / E2E | back 45 % de líneas (umbral 24 %) · front 4 % (umbral 4 %) · sin E2E | → T-010 |
| Dependencias (npm) | 🔴 3 críticas, 9 altas (21 en total) | T-022 bajó de 35 a 14 y T-006 sumó 7, todas de herramientas de test que no llegan a la app · de las críticas, 2 son de Vitest y 1 del servidor de desarrollo de Vite expuesto a la red (no usar `--host`) · 8 altas vienen del chatbot y 1 de React Router: piden versiones mayores → P1 |
| Seguridad | 🔴 reproducido 2026-12-22 en local | un paciente ve y modifica datos de otros pacientes y doctores → T-009 · resueltos: token que abría la cuenta de otro (T-026), registro de admin sin token (T-008), cambio de contraseñas ajenas (T-024), contraseña inicial pública (T-023) y contraseñas en los logs (T-025) |
| Última auditoría | 2026-10-10 | [initial](audits/2026-10-10-initial.md) · reverificada en [T-021](tasks/T-021-stage-closure-and-resume-plan.md) |

## Fase actual
P0 Estabilizar · iteración 3 de 3 en curso · ver [ROADMAP](ROADMAP.md)

## Decisiones pendientes del dueño
Con recomendación, para resolverlas rápido: en una sesión alcanza con «acepto las recomendaciones de STATUS» o con lo que quieras cambiar.

| # | Decisión | Recomendación | Bloquea |
|---|---|---|---|
| 1 | Demo pública (Render + Firebase) | **Suspender el back en Render hasta publicar los arreglos de seguridad de la iteración 1**: esas fallas están en el código que se publica. No se pudo comprobar si sigue activa | nada; es lo más urgente |
| 2 | Matriz de permisos por rol | Aceptar la propuesta de [T-009](tasks/T-009-server-role-based-authorization.md) | T-009 (iteración 3) |
| 3 | Variables en Render | Antes de deployar: `SEED_DEFAULT_PASSWORD` nueva; confirmar que `SECRET` no es el valor de `server/.env.example`, que es público; y borrar los logs viejos si se puede, porque guardan contraseñas. Si querés que Render no se duerma: `KEEP_ALIVE_ENABLED=true` (sin ella ya no hay ping) | el deploy |
| 4 | Botones de login demo en producción | Dejarlos ocultos (así quedó). Para mostrarlos: definir `VITE_DEMO_PASSWORD` al compilar, sabiendo que cualquiera la puede leer | nada |
| 5 | Historial del equipo | Copiar al fork las 2 ramas del original como tags (comandos en T-021): hoy la autoría de ~430 commits vive solo allá | nada |
| 6 | Protección de `main` | Completar [T-011](tasks/T-011-owner-branch-protection.md): faltan squash único y marcar como requeridos `verify` y `conventional-title`. Hoy exige 1 aprobación, que no podés darte en tus propios PR: bajarla a 0 | nada |
| 7 | Chatbot (`react-simple-chatbot`) | Quitarlo: está abandonado y arrastra vulnerabilidades | P1 |
| 8 | ADR 0001 y 0003 | Aceptar ambos | P1 |
| 9 | Licencia | Acordarla con el equipo: el código es de varias personas | P3 |
| 10 | Dependabot | Habilitarlo en *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo | los PR semanales de dependencias |

## Últimas sesiones (máx. 5; las anteriores → archive/log/AAAA-MM.md)
- 2026-12-22 · 🧠 Claude Code · implementó T-006 · el front tiene tests (Vitest) y el gate los corre con umbral de cobertura · PR #21
- 2026-12-22 · 🧠 Claude Code · implementó T-012 · Dependabot configurado; arranca cuando el dueño lo habilite en Settings · PR #20
- 2026-12-22 · 🧠 Claude Code · implementó T-007 · cada PR y `main` corren `verify.sh` en GitHub; vuelve a funcionar el control del título · PR #18
- 2026-12-22 · 🧠 Claude Code · implementó T-018 · el lint del front pasa y `verify.sh` queda en verde · PR #17
- 2026-12-22 · 🧠 Claude Code · implementó T-013 · el back solo hace el ping a Render si `KEEP_ALIVE_ENABLED=true`; en local y en los tests ya no llama a producción · PR #14
