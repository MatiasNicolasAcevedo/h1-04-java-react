# Estrategia de testing

Estado hoy: back con infraestructura lista (560 tests, 82 % de líneas), front con infraestructura lista (237 tests, 77 % de líneas), E2E con infraestructura lista (12 tests, cada uno en escritorio y celular). Esta guía define cómo se construye la red.

## 1. Pirámide y herramientas

**Back** (`server/`, JUnit 5 vía `spring-boot-starter-test`, AssertJ, Mockito, `spring-security-test`):
- **Unitarios** de servicios (`services/impl/*`): JUnit + AssertJ + Mockito para repositorios. Mockito con mesura: no mockear lo que se puede construir.
- **`@WebMvcTest`** por controller: validación (400), códigos HTTP, formato de error, seguridad (401/403) con `spring-security-test` (`@WithMockUser`, `jwt()`).
- **`@DataJpaTest`** solo para queries propias de repositorios.
- **Integración** `@SpringBootTest` + **Testcontainers PostgreSQL** (`@ServiceConnection`): misma base que producción, sin H2 (ver [ADR 0002](adr/0002-testcontainers-postgresql-for-tests.md)).
- **Cobertura:** JaCoCo (`./mvnw verify` genera `target/site/jacoco/` y aplica el umbral).

**Front** (`client/`):
- **Vitest** + **React Testing Library** + `@testing-library/user-event` + `jsdom`: probar comportamiento visible, consultar por rol/label/texto, nunca por clases CSS o estado interno.
- **MSW** para simular la API (handlers por servicio, derivados del OpenAPI `/v3/api-docs`).
- **Cobertura:** proveedor v8 de Vitest.

**E2E:** **Playwright**, pocos smoke tests de flujos críticos, en viewport desktop (1280) y mobile (375) — sirve también de control de responsive —, con screenshots y trazas en fallos. Viven en `e2e/` y corren con `./scripts/e2e.sh`, también en CI (job `e2e`):
- El script levanta DB + back + front con `scripts/dev.sh` y la configuración de los `.env.example` (nunca tu `.env`), espera a que los 3 usuarios de ejemplo puedan entrar, corre los tests y apaga todo. Si los puertos 8080 o 5173 están ocupados, no arranca.
- Lo que le pases va a Playwright: `./scripts/e2e.sh --project=mobile -g patient`.
- Para repetir rápido mientras escribís un test: `./scripts/dev.sh` en una terminal y, en otra, `cd e2e && E2E_PASSWORD='<SEED_DEFAULT_PASSWORD de server/.env.example>' npx playwright test` (de noche ya no quedan horarios para hoy y fallan los tests de la consulta: exportá en las dos terminales la misma `APP_TIME_ZONE`, p. ej. `Asia/Tokyo`; una vez antes: `npm ci && npx playwright install chromium`).
- Reporte: `e2e/playwright-report/index.html` (en CI, artefacto `e2e-report` si falla).

## 2. Qué testear y qué no
- Sí: reglas de negocio de servicios, validaciones de DTOs, permisos por rol, contratos de la API (status + forma del JSON), estados de UI (cargando, error, vacío, datos), redirecciones por rol.
- No: getters/setters, Lombok, mapeos triviales, código generado, el framework (que Spring inyecta o que React renderiza).

## 3. Convenciones
- **Ubicación:** back en `server/src/test/java/io/justina/server/<mismo paquete>`; front junto al componente: `Componente.test.jsx`.
- **Nombres:** `XServiceTest`, `XControllerTest`, `XRepositoryTest`, `XIT` (integración con Testcontainers); front `x.test.jsx`; E2E `e2e/tests/<flujo>.spec.js`.
- **Estructura:** Arrange / Act / Assert separados por una línea en blanco. Un comportamiento por test.
- **Nombre del test = comportamiento:** `createDoctor_returns400_whenEmailIsInvalid`, `it('redirects a patient to /patient after login')`.
- **Datos de prueba:** builders/fábricas (`TestData.doctor().withEmail(...)`, `src/test/fixtures/`), nunca depender del seed de `data/`. Si hace falta un usuario del seed, el test le pone su propia contraseña y `@Transactional` deshace el cambio (ver `HealthCheckIT`). Ojo: `@Transactional` en el test puede ocultar errores de carga *lazy* y de commit; en flujos de escritura, sumá un caso sin él que limpie lo que crea.
- **Archivos de referencia** (copiá su estilo; se crean en las tareas de infraestructura):
  - integración back: `server/src/test/java/io/justina/server/HealthCheckIT.java`, con la anotación `@IntegrationTest` (usarla siempre igual: así todos los `*IT` comparten contexto y contenedor)
  - permisos: una fila por endpoint en `server/src/test/java/io/justina/server/auth/AuthorizationMatrixIT.java` (también para uno nuevo)
  - flujo HTTP con token: `server/src/test/java/io/justina/server/auth/AuthFlowIT.java` (usa los usuarios del seed a propósito: probar que entran es su objetivo)
  - componente front: `client/src/Components/Login/Login.test.jsx`, con `renderWithProviders` (`client/src/test/`) y las respuestas de la API en `client/src/test/msw/handlers.js`
  - E2E: `e2e/tests/login.spec.js` (usa los usuarios del seed: es la app real)
- **Un solo test:** back `cd server && ./mvnw -q test -Dtest='NombreTest#metodo'` · front `cd client && npx vitest run src/ruta/archivo.test.jsx -t "nombre"`.

## 4. Reglas para todas las tareas
- Todo cambio de comportamiento viene con sus tests en el mismo PR.
- **Bugfix = primero un test que reproduce el bug y falla**, después el fix (mencionarlo en el PR).
- Antes de refactorizar o migrar código sin tests: tests de caracterización que fijen el comportamiento actual (aunque sea raro), y recién después el cambio.
- Prohibido borrar, deshabilitar (`@Disabled`, `.skip`, `.only`) o debilitar tests para que pase el build. Si un test está mal, se corrige y se justifica en el PR.
- Tests deterministas: sin depender del orden, de la hora (inyectar `Clock`), de la red (MSW / mocks) ni de datos compartidos entre tests. Un test inestable es un bug con su tarea.

## 5. Cobertura como trinquete
- T-001 y T-006 miden la línea de base y fijan el umbral (JaCoCo `check`, Vitest `coverage.thresholds`) en ese valor redondeado hacia abajo.
- El umbral del front (4 %) es de líneas y sentencias. No mide funciones ni ramas: v8 cuenta cada archivo no cargado como una sola, y un test nuevo podría bajar el porcentaje.
- **El umbral nunca baja.** Cada auditoría lo sube si la cobertura real creció.
- Meta orientativa: ≥ 70–80 % en `services/` y lógica del front; los flujos críticos siempre cubiertos de punta a punta. La cobertura es un piso, no el objetivo.

## 6. Flujos críticos (deben tener al menos un test que falle si se rompen)
1. Login por rol y redirección · 2. Acceso denegado sin token / rol incorrecto · 3. Alta de doctor y paciente (admin) · 4. Pedir turno (paciente) y ver turnos (doctor) · 5. Ficha e historia clínica del paciente · 6. Asignar tratamiento y receta · 7. Arranque con seed.

| Flujo | Estado al 2026-12-23 |
|---|---|
| 1 | ✅ `AuthFlowIT`, `Login.test.jsx` y E2E |
| 2 | ✅ `AuthFlowIT` y `AuthorizationMatrixIT` |
| 3 | ✅ `InitialPasswordIT`, `people.test.jsx` y E2E (alta de un paciente) |
| 4 | ✅ `AppointmentHoursIT`, `AppointmentStatusIT`, `NewTurn.test.jsx`, `appointmentLists.test.jsx` y E2E |
| 5 | ✅ permisos, `doctorPagesWithoutPatient.test.jsx` (paciente correcto) y `PatientRecordIT` y `PatientFilesIT` (guardar y leer) y E2E |
| 6 | ✅ `TreatmentFlowIT`, `Recipe.test.jsx` y E2E |
| 7 | ✅ `HealthCheckIT` y `AuthFlowIT`, que usan los usuarios del seed |

## 7. Roadmap de testing (antes de cualquier migración de versión)
1. ✅ T-001 — Back: JaCoCo con umbral de base (24 % de líneas), Testcontainers, `contextLoads` verde, primer `*IT`.
2. ✅ T-006 — Front: Vitest + RTL + MSW, `npm test`, umbral de base (4 % de líneas), primer test de ejemplo.
3. ✅ T-010 — E2E: Playwright + `scripts/e2e.sh` + job de CI, smoke del flujo 1. Los demás flujos copian `login.spec.js`.
4. 🤖 Caracterización: T-015 (auth, hecha), T-033 (tratamientos, hecha), T-034 (ficha del paciente, hecha) y el resto en el backlog.

## 8. Opcional (auditorías)
Mutation testing puntual con PIT (back) o Stryker (front) sobre `services/` críticos, para medir si los tests detectan cambios de lógica.
