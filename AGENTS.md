# AGENTS.md

Guía estable para cualquier agente (o persona) que trabaje en este repo. Imperativa y corta. Si algo acá deja de ser cierto, corregilo en el mismo PR.

## 1. Qué es
Justina.io: MVP de hackatón para gestión médica de pacientes trasplantados (pacientes, doctores, turnos, tratamientos, recetas). Monorepo:

```
server/   API REST Spring Boot (puerto 8080)        → server/AGENTS.md
client/   SPA React + Vite (puerto 5173)             → client/AGENTS.md
e2e/      tests de punta a punta (Playwright)
deploy/   compose y scripts para desplegar (con el Dockerfile de la raíz) → docs/DEPLOY.md
videos/   tráiler y demo de YouTube, generados por código → videos/README.md
scripts/  verify.sh (gate) · dev.sh (entorno local) · e2e.sh · docker-smoke.sh
docs/     estado, tablero, tareas, specs, ADRs, auditorías, protocolos de agentes
docker-compose.yml   PostgreSQL para desarrollo; con `--profile app`, la app completa
```

**Es un fork** de `No-Country-simulation/h1-04-java-react` (el repo del equipo). Todo se trabaja acá: los PR van contra `main` de `MatiasNicolasAcevedo/h1-04-java-react`, nunca contra el original.

### Ejecutores
Cada tarea, revisión o paso dice quién lo hace:

| Ícono | Ejecutor | Qué es | Para qué |
|---|---|---|---|
| 🧠 | **Modelo de frontera** | Un modelo potente (p. ej. Claude Code) | Infra de tests/CI/contenedores, seguridad, arquitectura, migraciones, specs y tareas, revisar lo riesgoso, auditar |
| 🤖 | **Agente gratuito** | El agente de IA gratuito integrado en IntelliJ IDEA (modelo Qwen; sin `gh` ni `/compact`) | Tareas chicas y bien especificadas, de a una, con sus tests; revisar PRs chicos sin riesgo |
| 👤 | **Dueño** | La persona dueña del repo | Decidir, configurar GitHub, rotar secretos, mergear y **cambiar de agente** |

- **El cambio de agente lo hace el 👤, a mano.** Ningún agente lanza a otro ejecutor (excepción: el sub-agente revisor, `CONTRIBUTING.md` §4).
- **Una cosa a la vez:** una sola cola ("Listas" en `docs/BACKLOG.md`), máximo 1 PR de tarea abierto.

### Traspasos
Al terminar una tarea, revisión o auditoría, o al no poder seguir, la respuesta final y `docs/STATUS.md` → "Foco" dicen:

> **Próximo paso:** T-NNN · <título> · **ejecuta: 🤖 agente gratuito (IntelliJ)** | **🧠 modelo de frontera** | **👤 dueño**
> **Qué hacer:** abrí <un chat nuevo del agente de IntelliJ | una sesión nueva de Claude Code | GitHub → …> y escribí: «<frase exacta>»

- **Atajos en Claude Code:** `/estado` (en qué quedamos) · `/tarea` (próxima tarea completa, con revisión por sub-agente; no mergea) · `/revisar N`. Equivalen a las frases largas.
- Frase para el 🤖: «Leé `AGENTS.md` y seguí `docs/agents/implementer.md`» (o `reviewer.md` para el PR #N). Para el 🧠: `/tarea`, o «Seguí `docs/agents/implementer.md`».
- Pasa **siempre** al 🧠: la primera de la cola es 🧠; una revisión que la matriz asigna a 🧠; el 🤖 escaló (2 intentos fallidos, decisión de diseño o algo fuera de alcance); hace falta una auditoría.

## 2. Stack (versiones reales)
- Back: Java 17 (target; se corre con 21), Spring Boot 4.2.1, Spring Security + JWT (jjwt 0.13.0), JPA/Hibernate, PostgreSQL 16, springdoc 3.3.0, Lombok, Maven wrapper (3.9.7).
- Front: React 18.3, Vite 5.4, React Router 6.30, Tailwind 3.4, Formik, JavaScript (sin TS), ESLint 8.
- Toolchain fijado: `.sdkmanrc` (Java 21), `.nvmrc` (Node 22).

## 3. Comandos verificados
| Para | Comando (desde la raíz) |
|---|---|
| Setup completo | README → "Paso a paso" (no se duplica acá) |
| Todo el entorno local | `./scripts/dev.sh` (apagar la base: `--down`) |
| **Gate (antes de cada PR)** | `./scripts/verify.sh` (o `--server` / `--client`; logs en `.verify-logs/`) |
| Un test del back | `cd server && ./mvnw -q test -Dtest='NombreTest#metodo'` |
| Un test del front | `cd client && npx vitest run src/ruta/archivo.test.jsx` |
| Lint del front | `cd client && npm run lint` |
| Base de datos | `docker compose up -d --wait db` |
| App completa en contenedores | `docker compose --profile app up -d --build` (necesita los dos `.env`) |
| Imágenes de despliegue | `./scripts/docker-smoke.sh` (las construye y las prueba) |
| E2E (levanta y apaga todo solo) | `./scripts/e2e.sh` (un proyecto: `--project=mobile`) |

Hoy `verify.sh` pasa completo (la parte `server` necesita Docker). Si algo falla, mirá `docs/STATUS.md` → Salud para saber si es esperable.

## 4. Protocolo de sesión
1. Al empezar: leé `docs/STATUS.md` y `docs/BACKLOG.md`, y mirá los PR abiertos (`gh pr list`; sin `gh`: `git ls-remote --heads origin`: una rama `*/T-NNN-*` = tarea tomada).
2. **Una tarea a la vez:** si hay un PR de tarea abierto, no se empieza otra.
3. Tomá siempre **la primera** de "Listas". Si no te corresponde (es 🧠 y sos el 🤖, o es 👤): no la tomes ni saltees; avisá con el formato de "Traspasos" y terminá.
4. **Antes del primer commit**, creá la rama con el nombre exacto de la tarea (`<tipo>/T-NNN-slug`); PR en draft enseguida (sin `gh`: link de comparación, ver `docs/agents/implementer.md` §4).
5. Los tests van en el mismo PR que el cambio.
6. Al terminar: `./scripts/verify.sh` (sin regresiones), tarea + tablero + `STATUS.md` actualizados, PR listo, traspaso y sesión nueva.
7. Protocolos completos: implementar → `docs/agents/implementer.md` (🤖 y 🧠) · revisar → `docs/agents/reviewer.md` (quien diga "Revisa") · auditar → `docs/agents/auditor.md` (solo 🧠).

## 5. Gestión de contexto
- **Una tarea = una sesión.** Al cerrar una tarea, revisión o auditoría, no sigas con otra: sugerí sesión nueva. El estado ya está en `STATUS.md` y `BACKLOG.md`.
- **Sugerí compactar** solo a mitad de un trabajo largo y si: cerraste una sub-etapa (p. ej. diagnóstico → implementación); acumulaste logs/diffs/archivos que ya no sirven; el uso de contexto supera ~60 % (🧠) o ~50 % (🤖); o ves degradación (releer archivos, olvidar decisiones, repetir intentos).
- **Antes de sugerirlo, persistí:** "Notas de implementación" de la tarea (hecho / pendiente / próximo paso), commit y push.
- **Cómo, 🧠 (Claude Code):** dale al usuario `/compact Conservar: tarea T-NNN, rama y PR, decisiones, archivos modificados, estado de verify y próximo paso. Descartar: logs y contenido de archivos ya procesados.` y «después escribime "seguí con T-NNN"».
- **Cómo, 🤖 (sin `/compact`):** compactar = **chat nuevo**. Decile al usuario: «Abrí un chat nuevo del agente de IntelliJ y escribí: Leé `AGENTS.md` y seguí `docs/agents/implementer.md` (retomando T-NNN)».
- **No compactes** justo antes de terminar ni entre tareas.
- **Higiene:** salida acotada (`-q`, `| tail -n 60`); grep/glob antes de abrir; leé rangos de líneas; no abras lockfiles, `target/`, `node_modules/`, `dist/`, `client/src/Assets/` ni `docs/archive/`; no pegues archivos enteros en las respuestas; respuestas finales cortas.

## 6. Configuración
- **Regla:** todo archivo de configuración con valores por entorno tiene su **versión de ejemplo commiteada** (`*.example`) y el archivo real está en `.gitignore`.
- Hoy: `server/.env.example` → `cp server/.env.example server/.env` (el back lo lee solo si arranca desde `server/`). Front: `client/.env.example` → `client/.env` (`VITE_API_URL`); `npm run build` exige exportar `VITE_API_URL` y no usa la de `client/.env` (`client/.env.production` la vacía).
- Los valores de ejemplo son inventados, válidos para local y coherentes con `docker-compose.yml`: alcanza con copiarlos sin editar.
- **Al agregar o renombrar una variable**, en el mismo PR: su `.example` (con comentario), `docs/SETUP.md` (tabla de variables), README si cambia un paso y `docker-compose.yml` si la usa.
- Nunca leas ni commitees el archivo real (`.env`); no copies valores reales en docs.

## 7. Mapa de documentación
| Archivo | Qué contiene | Cuándo leerlo |
|---|---|---|
| `docs/STATUS.md` | Dónde estamos, salud, próximo paso | Siempre, al empezar |
| `docs/BACKLOG.md` | Tablero de tareas | Siempre, al empezar |
| `docs/tasks/T-NNN-*.md` | Spec de cada tarea pendiente (las hechas, en `docs/archive/tasks/`) | Al tomarla |
| `docs/DESIGN.md` | Guía de diseño del front | Al tocar una pantalla |
| `docs/MANUAL.md` | Manual de usuario (generado: no se edita a mano) | Al cambiar lo que ve una persona en la app |
| `docs/TESTING.md` | Estrategia y convenciones de tests | Al escribir tests |
| `CONTRIBUTING.md` | Ramas, commits, PR, revisión, merge | Al abrir PR o revisar |
| `docs/ARCHITECTURE.md` | Componentes, modelo, endpoints | Si la tarea toca estructura |
| `docs/SETUP.md` | Variables, IDE, agentes, problemas de entorno | Si el entorno falla |
| `docs/DEPLOY.md` | Desplegar en uno o en varios contenedores | Si se toca `Dockerfile` o `deploy/` |
| `docs/ROADMAP.md` | Fases e hitos | Auditorías / planificación |
| `docs/adr/` | Decisiones de arquitectura | Si la tarea lo enlaza |
| `docs/specs/` | Specs de features multi-tarea | Si la tarea lo enlaza |
| `docs/audits/` | Auditorías fechadas | Solo auditorías o si la tarea lo enlaza |
| `docs/archive/` | Histórico | **No leer** salvo que la tarea lo indique |

## 8. Convenciones actuales (las que existen, no las ideales)
- **Back** (paquete `io.justina.server`): controller → service (interfaz + `impl/`) → repository (Spring Data). DTOs en `dtos/request` y `dtos/response`, nunca entidades en la respuesta. Validación con `@Valid` + anotaciones en el DTO. Respuestas como `Map<String,Object>` con `message` y el dato. Excepciones propias en `exceptions/`. Inyección `@Autowired` por campo (código nuevo: preferí constructor). Rutas `v1/api/<recurso>/<verbo>` (p. ej. `/doctors/getAllDoctors`).
  - Referencias: controller `server/src/main/java/io/justina/server/controllers/DoctorController.java` · servicio `services/impl/DoctorServiceImpl.java` · DTO `dtos/request/DoctorRequestDTO.java` · repo `repositories/DoctorRepository.java`.
- **Front:** componentes `.jsx` por rol en `client/src/Components/<Rol>/<Pantalla>/`, CSS en archivo hermano en minúsculas o Tailwind; llamadas HTTP solo en `client/src/services/*.js` (funciones `async` que reciben `token`); sesión en `DoctorContext` (`client/src/context/DoctorContext.jsx`); rutas en `client/src/Router/Routers.jsx` con `PrivateRoute role=...`.
  - Referencias: servicio `client/src/services/doctorServices.js` · pantalla `client/src/Components/Doctor/PatientList/PatientList.jsx`.
- **Tests:** back, copiá `server/src/test/java/io/justina/server/HealthCheckIT.java` y usá `@IntegrationTest`. Front, copiá `client/src/Components/Login/Login.test.jsx`. Ver `docs/TESTING.md`.
- Textos de UI en español; código e identificadores en inglés.

## 9. Git (resumen; detalle en `CONTRIBUTING.md`)
- GitHub Flow: rama corta desde `main` actualizado, `<tipo>/T-NNN-slug`; nunca commitear ni pushear a `main`.
- Conventional Commits `tipo(alcance): descripción` con footer `Refs: T-NNN`.
- Un PR por tarea, título = Conventional Commit (se valida en CI), squash merge.
- Revisión siempre en otra sesión (o sub-agente a pedido del dueño) con `docs/agents/reviewer.md`; mergea el dueño.

## 10. Límites (no tocar sin una tarea que lo pida)
- Versiones mayores de dependencias, Java, Node, Spring Boot, React.
- Seguridad/autenticación (`server/.../config/`), CORS, JWT.
- Modelo de datos, entidades y seed (`server/.../entities/`, `data/`).
- Deploy y configuración de producción (`Dockerfile`, `deploy/`) y CI (`.github/workflows/`).
- Secretos: nunca commitear `.env` ni credenciales; no copiar contraseñas del seed en docs.
- Tests: nunca borrar, saltear, deshabilitar ni debilitar; nunca bajar umbrales de cobertura.
- Nunca commitear a `main`, forzar push ni mergear sin revisión aprobada.

## 11. Gotchas del entorno
- En local, `DB_DDL_AUTO` vale `create-drop`: cada arranque del back borra la base y recarga el seed. En los despliegues vale `update` y los datos quedan.
- Si `./mvnw` da *Permission denied*: `chmod +x server/mvnw`.
- Docker Hub y Maven Central pueden devolver 429 en entornos compartidos: reintentar, o ver `docs/SETUP.md` § Claude Code en la nube.
- En Claude Code en la nube `gh pr …` no funciona y Docker arranca apagado: mismos pasos, en `docs/SETUP.md` § Claude Code en la nube.
- `/v1/api/render/health` responde ~2 s antes de que termine el seed: un login inmediato puede fallar.
