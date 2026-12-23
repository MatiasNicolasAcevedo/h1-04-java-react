# T-010 · Set up Playwright E2E smoke tests and scripts/e2e.sh
- Estado: Hecha · Prioridad: P0 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `test/T-010-e2e-infrastructure` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-002, T-003, T-007 · Spec/ADR: docs/TESTING.md §1 (E2E)
- Revisa: 🧠 modelo de frontera (sesión nueva, o sub-agente si el dueño lo pide) + 👤 dueño

## Por qué
Ningún test cubre los flujos de punta a punta (auditoría §4.7). En la auditoría el login por rol se probó a mano con Playwright redirigiendo la URL de producción; con T-003 eso deja de hacer falta.

## Objetivo
`./scripts/e2e.sh` levanta DB + back + front, corre el smoke del flujo crítico 1 (login por rol y redirección) en desktop (1280×800) y mobile (375×812), y lo corre también CI.

## Alcance
- Incluye: carpeta `e2e/` en la raíz con su `package.json` (o en `client/`, decidir y justificar), `playwright.config.js` con 2 proyectos (desktop/mobile), `webServer` o arranque vía `scripts/e2e.sh`; test `login.spec.js` (3 roles → URL esperada) y control de responsive (`document.documentElement.scrollWidth <= viewport`); job `e2e` en `ci.yml` con reporte HTML como artefacto si falla.
- **No incluye:** más flujos (tareas 🤖 posteriores copian este estilo), axe/accesibilidad (P3).

## Leer antes
- `scripts/dev.sh` (cómo arrancar y esperar cada parte) · `.github/workflows/ci.yml` (T-007)
- README paso 6 (contraseña seed) · auditoría §4.5 (medición de overflow)

## Archivos previstos
- crear: `scripts/e2e.sh`, `e2e/package.json`, `e2e/package-lock.json`, `e2e/playwright.config.js`, `e2e/tests/login.spec.js`
- modificar: `.github/workflows/ci.yml`, `docs/TESTING.md`, `AGENTS.md` (comando e2e), `README.md` (§ Tests), `.gitignore` (reportes)

**Ojo:** `/v1/api/render/health` responde ~2 s antes de que termine el seed (comprobado el 2026-12-22: los primeros logins fallan). `e2e.sh` tiene que esperar a que funcione un login, no solo el health.

## Tests
- `login.spec.js`: admin → `/admin`, doctor → `/doctorPatient`, paciente → `/patient`; credenciales inválidas → sigue en `/login` con mensaje; sin overflow horizontal en 375 px.

## Criterios de aceptación
- [x] `./scripts/e2e.sh` termina con código 0 en local (y ≠ 0 si se rompe la redirección, probado).
- [x] Corre en ambos viewports; screenshots y trazas solo en fallos.
- [x] Job `e2e` en CI en verde en este PR.
- [x] TESTING.md y AGENTS.md con el comando real.

## Notas de implementación
- Los tests viven en `e2e/` y no en `client/`: prueban back y front juntos, y así Playwright no entra en las dependencias del front ni en su `npm audit`.
- `e2e.sh` reusa `dev.sh` para levantar todo, así no hay dos formas distintas de arrancar. Para eso se corrigió `dev.sh`: si se lo cortaba durante el arranque, seguía esperando al back.
- La configuración sale siempre de los `.env.example`; `client/.env` y `server/.env` no cambian el resultado.
- Los tests bloquean todo lo que no sea `localhost` (íconos, fuentes): el resultado no depende de internet.
- Probado que falla: con la redirección del paciente rota, `e2e.sh` termina en 1; con una pantalla más ancha que el celular, también.
- El control de ancho corre en los dos tamaños y encontró un error real: la agenda del admin era más ancha que la pantalla (2082 px en 1280; en 375 px, 394 en CI, según la fuente instalada). Se corrigió acá con una clase (`min-w-0` en el `<main>` de `Admin.jsx`) porque sin eso el job no queda en verde: ahora se desplaza la tabla y no la página.
- Se sumó `e2e/` a Dependabot.
- Sin verificar: Windows y macOS (todo se probó en Linux).

## Resultado
- PR: [#26](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/26) · Qué cambió: `e2e/`, `scripts/e2e.sh`, job `e2e` en CI y ancho de la agenda del admin · Tests agregados: `login.spec.js` (4 tests × 2 tamaños) · Pendientes → nuevas tareas: agenda del admin vacía los domingos en el celular (backlog)
