# T-021 · Close the stage and leave an actionable resume plan
- Estado: Hecha · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `claude/nice-ritchie-qxtmk5` (asignada por Claude Code en la nube; parte de `docs/T-019-align-bootstrap-v3`) · Depende de: T-019 · Spec/ADR: —
- Revisa: 👤 dueño

## Por qué
El dueño pidió cerrar de la mejor manera el proyecto hecho con su equipo, confirmar si el repo es su fork y dejar un plan ágil para retomarlo con agentes. El PR #2 (T-019) había quedado en draft y frenaba la cola.

## Alcance
- Incluye: confirmar el fork y compararlo con el original; reverificar los hallazgos críticos; reordenar la cola; atajos de Claude Code; `verify.sh` sin falso ✅; pasos que faltaban para sesiones en la nube.
- **No incluye:** código de la aplicación (cada cambio va en su tarea), mergear, ni tocar GitHub, Render o Firebase.

## Comprobado el 2026-12-22
**Fork.** `MatiasNicolasAcevedo/h1-04-java-react` es fork directo de `No-Country-simulation/h1-04-java-react`, creado el 2024-09-25.
- El `main` original (`73bddce`) está completo en este `main`. El original no avanzó desde agosto de 2024.
- Ningún archivo existe solo en las ramas `backend-development` y `frontend-development` del original. Las diferencias son mejoras hechas acá.
- Lo que **no** está acá es el historial: ~430 commits con la autoría del equipo viven solo en esas dos ramas (a `main` entraron resumidos).

**App en local** (DB del compose + back con `.env.example`):

| Prueba | Resultado | Tarea |
|---|---|---|
| Login por API de admin, doctor y paciente | 200 con token | — |
| `POST /auth/admin-register` **sin token**, body válido | 200 y el usuario nuevo entra como ADMIN | T-008 |
| Paciente → `getAllUsers` y `getAllPatients` | 200 | T-009 |
| Login con body inválido | 500 con detalle interno | T-017 |
| Arranque del back | intenta llamar a Render al iniciar | T-013 |
| Login apenas responde el health | falla ~2 s, hasta que termina el seed | T-010 |

**Gate.** `verify.sh` decía `server: ✅ build` aunque Maven no hubiera arrancado. Ahora exige clases recién compiladas. Probado con: tests que fallan, Maven que no descarga y error de compilación.

**Secretos.** Búsqueda en el historial del fork y del original: solo valores de ejemplo. Las contraseñas seed sí están en el código (T-008).

## Decisiones de planificación
- **T-008 pasa al 4.º lugar** (antes esperaba detrás de lint, PropTypes y tests del front): es la falla más grave y solo necesita T-001.
- **T-020 (contenedores) pasa al final:** `./scripts/dev.sh` ya levanta todo y no desbloquea ninguna tarea.
- **T-022 nueva:** `npm audit` pasó de 0 a 2 críticas.
- **Una sola cola en 3 iteraciones** en lugar de "Listas" + "Bloqueadas": el orden ya respeta las dependencias. Solo T-009 queda bloqueada, por la decisión del dueño.

## Para el dueño: conservar el historial del equipo (opcional)
Deja en el fork una copia de las dos ramas como tags, sin tocar `main`. El primer comando se probó en un clon descartable:

```bash
git fetch https://github.com/No-Country-simulation/h1-04-java-react backend-development:refs/tags/archive/equipo-backend-2024 frontend-development:refs/tags/archive/equipo-frontend-2024
```

```bash
git push origin archive/equipo-backend-2024 archive/equipo-frontend-2024
```

## Resultado
- Qué cambió: `docs/STATUS.md`, `docs/BACKLOG.md`, `docs/ROADMAP.md`, protocolos, `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `docs/SETUP.md` § Claude Code en la nube, `.claude/skills/`, `scripts/verify.sh` · Tests agregados: — · Pendientes → nuevas tareas: T-022
- El PR de esta rama contiene los commits del PR #2: al mergearlo, cerrar el #2 sin mergear.
