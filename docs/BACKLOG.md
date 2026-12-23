# Tablero
> Reglas: **una tarea a la vez** (máx. 1 PR de tarea abierto) · la **cola** está en orden de ejecución y ya respeta las dependencias: se toma siempre **la primera** ·
> si la primera no te corresponde (🧠 y sos el 🤖, o 👤), **no saltees** a la siguiente: avisá con el formato de "Traspasos" (`AGENTS.md` §1) y terminá ·
> las 👤 que no bloquean nada van al final con "(no bloquea la cola)" · una tarea con PR abierto o rama remota `*/T-NNN-*` está tomada ·
> cada **iteración** termina en un punto sano para pausar: al cerrarla, decidí si seguís o frenás ahí ·
> formato: `- T-NNN · Pn · S/M/L · 🤖 gratuito|🧠 frontera|👤 dueño · Título → [tarea](tasks/T-NNN-slug.md)`
> Próximo ID libre: T-028

## 🔨 En curso / en revisión (con su PR)
- (vacío)

## ✅ Listas (la cola)

### Iteración 1 · Usable en local y sin la puerta abierta
_Al terminar: iniciás sesión desde la pantalla contra tu back local, el back tiene tests y nadie puede hacerse ADMIN ni entrar a la cuenta de otro._
- (completa: 10/10)

### Iteración 2 · Gate en verde y CI
_Al terminar: `./scripts/verify.sh` pasa y cada PR se controla solo en GitHub._
- (completa: 6/6)

### Iteración 3 · Datos protegidos por rol → release `v0.1.0`
_Al terminar: cada rol ve solo lo suyo, con tests de punta a punta. Cierra la fase P0._
- T-020 · P0 · M · 🧠 frontera · Contenerizar la app completa y completar el harness → [tarea](tasks/T-020-containerize-full-app-and-complete-harness.md)

### Sin orden (no bloquean la cola)
- T-011 · P0 · S · 👤 dueño · Protección de `main` en GitHub → [tarea](tasks/T-011-owner-branch-protection.md)

## ⛔ Bloqueadas
- (vacío)

## 📥 Backlog (sin refinar: una línea, sin archivo de tarea todavía)
- Caracterización por controller (doctors, patients, appointments, treatments) siguiendo `AuthFlowIT` · P0 · 🤖
- Resto de `npm audit` (Vite, Vitest, React Router y chatbot: versiones mayores) · P1 · 🧠
- Spring Boot 3.3 → 3.5 (+ springdoc 2.8, jjwt 0.12) · P1 · 🧠 · [ADR 0003](adr/0003-upgrade-path-spring-boot.md)
- Spring Boot 3.5 → 4.x con OpenRewrite · P1 · 🧠
- Java 21 como target (`java.version`), imagen `eclipse-temurin` en `Dockerfile` · P1 · 🧠
- Vite 5 → 7/8 (y con él Vitest 3 → 5, MSW 2 → 3), React 18 → 19, React Router 7 (6.30 ya avisa de los *future flags* en desarrollo), ESLint 9 flat config · P1 · 🧠
- Tailwind 3 → 4 · P1 · 🧠
- Quitar o reemplazar `react-simple-chatbot` (arrastra 8 de las 9 vulnerabilidades altas que deja T-022) · P1 · 🧠 · decisión del dueño
- Flyway + perfiles `dev`/`demo`/`prod`, `ddl-auto=validate`; quitar entonces el control de arranque de `JwtService` (T-026), que supone una sola instancia del back · P1 · 🧠 · [ADR 0001](adr/0001-postgresql-as-only-database.md)
- Quitar driver MySQL, `javax.mail-api` y `swagger-models` fijado · P1 · 🤖
- Logger en lugar de `System.out` y `printStackTrace`; niveles por perfil; no registrar `e.getMessage()` de errores de correo, que puede traer el email del paciente, ni el `documentType` rechazado (`PatientServiceImpl.java:120`), donde alguien puede haber cargado el número de documento · P1 · 🤖
- Emails en UTF-8: `EmailService` crea el `MimeMessageHelper` sin indicarlo y las «ñ» y tildes pueden llegar mal · P2 · 🤖
- Avisar al admin si falla el email de bienvenida y ponerle tiempo límite al SMTP · P1 · 🤖
- Login con clave incorrecta muestra el texto «ErrorMessage»: `Login.jsx` espera «Invalid credentials» y el back responde «Error al iniciar sesión: Bad credentials» · P1 · 🤖
- `PreviousConsultation.jsx` pide los turnos (`getAppointmentById`) y descarta la respuesta: usarla o quitar el pedido · P2 · 🤖
- `Login.jsx:168` usa `theme="purpleClear"`, que `ButtonComponent` no acepta: aviso en la consola · P3 · 🤖
- Un 401/403 al pedir un paciente no cierra la sesión: `patientServices.js` lanza «Error fetching doctor data» y `fetchPatientById` espera «Error fetching patient data» · P2 · 🤖
- `updateAvailableHours` (`NewTurn.jsx`) no maneja los errores del pedido de turnos · P2 · 🤖
- `updateAppointment` no controla si el horario nuevo está ocupado: permite una doble reserva · P1 · 🤖
- `AuthorizationMatrixIT` detecta un endpoint sin regla, pero no uno sin fila en la matriz · P2 · 🧠
- Un turno cancelado sigue ocupando el horario y vuelve a aparecer en «Turnos» al recargar: `createAppointment` y las pantallas ignoran `isActive` · P1 · 🤖
- «Nuevo turno» pide los turnos del paciente 2 veces al elegir un día (el clic y el efecto) · P3 · 🤖
- Borrar componentes sin uso: `DoctorCard`, `HomeLayout`, `Pacient.jsx` y `ProfileButton` · P3 · 🤖
- "Mi Perfil" del admin (`Settings.jsx`) no guarda nada · P2 · 🤖
- `/consultation`, `/previous-consultation` y `/patientRecord` quedan en blanco si se abren por URL directa · P2 · 🤖
- Formateadores: Prettier (front) y Spotless (back) en un PR de solo formato · P1 · 🧠
- OWASP dependency-check en CI · P1 · 🧠
- Errores con `ProblemDetail` y sin try/catch en controllers · P1 · 🧠
- Spec y seed de turnos (agenda del doctor y del admin desde la API) · P2 · 🧠
- Conectar planes de tratamiento del paciente a la API (hoy mock) · P2 · 🧠
- Spec de trasplante cruzado (`CrossTransplant` sin endpoints) · P2 · 🧠
- Recuperar contraseña (endpoint + email) · P2 · 🧠
- Mailpit en docker-compose para probar emails en local · P2 · 🤖
- Paginación en listados (`getAll*`) y revisión de N+1 · P2 · 🧠
- Separar `AuthContext` de `DoctorContext`; cliente HTTP único · P2 · 🧠
- Inyección por constructor al tocar cada clase; `Clock` inyectado · P2 · 🤖
- Impedir el login de usuarios desactivados (`User.isEnabled()` ignora `isActive`) · P1 · 🧠
- `UserAccessIT`: falta el caso permitido de `addDocumentImages` (dueño y admin, con un archivo vacío para no usar Cloudinary) y de `deleteUser` (admin) · P2 · 🤖
- `deleteUser` da 500 al borrar un paciente · P1 · 🤖
- Validar que lo que se sube como imagen lo sea (`ImageHelper`) · P1 · 🧠
- Mensaje de error fijo cuando falla la subida en `addDocumentImages` · P1 · 🤖
- Rate limiting del login · P2 · 🧠
- JWT en `localStorage`: evaluar cookie httpOnly (ADR) · P2 · 🧠
- Partir `NewTurn.jsx` (994 líneas) y `Routers.jsx` · P2 · 🧠
- Overflow horizontal de la landing en 768 px · P3 · 🤖
- Íconos offline (sin `api.iconify.design` en runtime) · P3 · 🤖
- Lazy routes para bajar el bundle de 678 kB · P3 · 🤖
- Accesibilidad con axe en E2E · P3 · 🤖
- Capturas propias en `docs/images/`, badges de cobertura · P3 · 🤖
- Regla `no-console` en ESLint · P3 · 🤖
- Fallar el build de producción del front si falta `VITE_API_URL` (hoy cae a `localhost:8080`) · P3 · 🤖
- Migrar el front a TypeScript (y quitar `eslint-disable react/prop-types`) · P3 · 🧠
- Nombres consistentes (`Pacient/`, `Weekk.jsx`, `DataLoaderAppoinment`) · P3 · 🤖
- Licencia del proyecto · P3 · 👤 dueño
- Deploy desde CI (Render + Firebase) · P3 · 🧠
- `PrivateRoute.jsx`: `<Navigate to='/' />` sin `replace`; el botón «Atrás» vuelve a la página privada y rebota otra vez a `/` · P2 · 🤖
- `DoctorContext.jsx`: borrar la copia vieja del componente, comentada al final · P3 · 🤖
- La agenda del admin es más ancha que la pantalla en 1280 px (2082 px) y corre toda la página: falta `min-w-0` en el `<main>` de `Admin.jsx`. Al arreglarlo, quitar el `if (isMobile)` de `e2e/tests/login.spec.js` · P2 · 🤖
- La agenda del admin en el celular sale vacía los domingos: `daysOfWeek[new Date().getDay() - 1]` (`Appointments.jsx`) da -1 · P2 · 🤖

## 🏁 Hecho reciente (máx. 10; las más viejas → archive/tasks/)
- T-010 · Tests de punta a punta con Playwright y `scripts/e2e.sh` · 2026-12-23 · [PR #26](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/26)
- T-027 · Las imágenes se envían a Cloudinary sin crear archivos en el servidor · 2026-12-22 · [PR #25](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/25)
- T-016 · `PrivateRoute` redirige sin sesión · 2026-12-22 · [PR #24](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/24)
- T-006 · Infraestructura de tests del front: Vitest, Testing Library y MSW · 2026-12-22 · [PR #21](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/21)
- T-017 · Errores 400/404 correctos y sin filtrar detalles · 2026-12-22 · [PR #23](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/23)
- T-009 · Permisos por rol en todos los endpoints · 2026-12-22 · [PR #22](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/22)
- T-015 · Tests de caracterización de login y endpoints protegidos · 2026-12-22 · [PR #19](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/19)
- T-012 · Dependabot para Maven, npm y GitHub Actions (falta que el dueño lo habilite) · 2026-12-22 · [PR #20](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/20)
- T-007 · CI con `verify.sh` y control del título de los PR arreglado · 2026-12-22 · [PR #18](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/18)
- T-018 · Dependencias de los hooks del front: lint sin problemas y `verify.sh` en verde · 2026-12-22 · [PR #17](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/17)
