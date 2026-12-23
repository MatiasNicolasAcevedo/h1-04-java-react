# Tablero
> Reglas: **una tarea a la vez** (máx. 1 PR de tarea abierto) · la **cola** está en orden de ejecución y ya respeta las dependencias: se toma siempre **la primera** ·
> si la primera no te corresponde (🧠 y sos el 🤖, o 👤), **no saltees** a la siguiente: avisá con el formato de "Traspasos" (`AGENTS.md` §1) y terminá ·
> las 👤 que no bloquean nada van al final con "(no bloquea la cola)" · una tarea con PR abierto o rama remota `*/T-NNN-*` está tomada ·
> cada **iteración** termina en un punto sano para pausar: al cerrarla, decidí si seguís o frenás ahí ·
> formato: `- T-NNN · Pn · S/M/L · 🤖 gratuito|🧠 frontera|👤 dueño · Título → [tarea](tasks/T-NNN-slug.md)`
> Próximo ID libre: T-036

## 🔨 En curso / en revisión (con su PR)
- T-035 · Spring Boot 3.3 → 3.5 · [PR #35](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/35)

## ✅ Listas (la cola)

- (vacío: hay que preparar la iteración 5 desde el backlog)

_Las iteraciones 1 a 4 están completas (la 4 dejó tests de los flujos médicos y Spring Boot 3.5): "Hecho reciente" y [archivo](archive/tasks/hecho.md)._

### Sin orden (no bloquean la cola)
- T-011 · P0 · S · 👤 dueño · Protección de `main` en GitHub → [tarea](tasks/T-011-owner-branch-protection.md)

## ⛔ Bloqueadas
- (vacío)

## 📥 Backlog (sin refinar: una línea, sin archivo de tarea todavía)
- Caracterización del resto: editar y desactivar doctores, y ver turnos (tratamientos y ficha: T-033 y T-034) · P1 · 🤖
- Resto de `npm audit` (Vite, Vitest, React Router y chatbot: versiones mayores) · P1 · 🧠
- Spring Boot 3.5 → 4.x con OpenRewrite; antes, reemplazar lo que ya está obsoleto en la 3.5: `AntPathRequestMatcher` (`SecurityConfig`), el constructor vacío de `DaoAuthenticationProvider` (`AppConfig`) y `@MockBean` (`IntegrationTest`) · P1 · 🧠 · [ADR 0003](adr/0003-upgrade-path-spring-boot.md)
- Swagger UI no permite probar `addDocumentImages` ni `uploadFile`: no declaran `consumes = MULTIPART_FORM_DATA_VALUE` (antes de T-035 tampoco se podía) · P3 · 🤖
- Test de `uploadFile` + `getPatientFiles`: guarda los bytes en la base, no usa Cloudinary y se prueba sin red · P2 · 🤖
- Java 21 como target (`java.version`), imagen `eclipse-temurin` en `Dockerfile` · P1 · 🧠
- Vite 5 → 7/8 (y con él Vitest 3 → 5, MSW 2 → 3), React 18 → 19, React Router 7 (6.30 ya avisa de los *future flags* en desarrollo), ESLint 9 flat config · P1 · 🧠
- Tailwind 3 → 4 · P1 · 🧠
- Quitar o reemplazar `react-simple-chatbot` (arrastra 8 de las 9 vulnerabilidades altas que deja T-022) · P1 · 🧠 · decisión del dueño
- Flyway + perfiles `dev`/`demo`/`prod`, `ddl-auto=validate`; quitar entonces el control de arranque de `JwtService` (T-026), que supone una sola instancia del back · P1 · 🧠 · [ADR 0001](adr/0001-postgresql-as-only-database.md)
- Quitar driver MySQL, `javax.mail-api` y `swagger-models` fijado · P1 · 🤖
- Logger en lugar de `System.out` y `printStackTrace`; niveles por perfil; no registrar `e.getMessage()` de errores de correo, que puede traer el email del paciente, ni el `documentType` rechazado (`PatientServiceImpl.java:120`), donde alguien puede haber cargado el número de documento · P1 · 🤖
- Emails en UTF-8: `EmailService` crea el `MimeMessageHelper` sin indicarlo y las «ñ» y tildes pueden llegar mal · P2 · 🤖
- Avisar al admin si falla el email de bienvenida y ponerle tiempo límite al SMTP · P1 · 🤖
- `Login.jsx:168` usa `theme="purpleClear"`, que `ButtonComponent` no acepta: aviso en la consola · P3 · 🤖
- `AuthorizationMatrixIT` detecta un endpoint sin regla, pero no uno sin fila en la matriz · P2 · 🧠
- `QueryCompletion.jsx` muestra siempre «Laura Gomez», sea quien sea el paciente de la consulta · P2 · 🤖
- Dos pedidos simultáneos pueden reservar el mismo horario: falta un índice único en la base (junto con Flyway) · P1 · 🧠
- La API acepta turnos en días u horas en que el doctor no atiende; la pantalla no los ofrece · P2 · 🤖
- Borrar componentes sin uso: `DoctorCard`, `HomeLayout`, `Pacient.jsx` y `ProfileButton` · P3 · 🤖
- "Mi Perfil" del admin (`Settings.jsx`) no guarda nada · P2 · 🤖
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
- `UserAccessIT`: falta el caso permitido de `addDocumentImages` (dueño y admin, con un archivo vacío para no usar Cloudinary) y de `deleteUser` (admin) · P2 · 🤖
- Falta una forma de reactivar a un usuario desactivado (hoy, solo en la base) · P2 · 🧠
- El login de un usuario desactivado responde más rápido que el resto y deja deducir que la cuenta existe: controlar la baja después de la clave (`AppConfig.authenticationProvider`) · P2 · 🧠
- Impedir que se desactive al último admin · P2 · 🧠
- Ver, editar o desactivar un tratamiento o una receta que no existe da 500 en lugar de 404: el servicio lanza `ResourceNotFoundException` y los controllers capturan otra (actualizar el caso 5 de `TreatmentFlowIT`, de T-033) · P1 · 🤖
- Crear un tratamiento para un paciente que no existe da 500 en lugar de 404 (actualizar el caso de `TreatmentFlowIT`) · P1 · 🤖
- Crear o editar una receta no valida los datos: a `MedicalPrescriptionController` le falta `@Valid`, y un campo vacío o con números se guarda (o da 500 si falta) · P1 · 🤖
- El límite de 5000 al reemplazar la historia clínica o las patologías (`MedicalHistoryUpdateDTO`, `PathologiesUpdateDTO`) cuenta entradas, no caracteres · P2 · 🤖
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
- Migrar el front a TypeScript (y quitar `eslint-disable react/prop-types`) · P3 · 🧠
- Nombres consistentes (`Pacient/`, `Weekk.jsx`, `DataLoaderAppoinment`) · P3 · 🤖
- Licencia del proyecto · P3 · 👤 dueño
- Antes de volver a publicar (revisión del PR #31): con `CLIENT_URL` vacía el CORS rechaza todo sin avisar, y con barra final los emails enlazan a `//login`; `npm run build -- --mode staging` acepta la URL local de `client/.env`; `firebase.json` compila al desplegar y necesita `VITE_API_URL` exportada · P3 · 🧠
- Volver a publicar la app y automatizar el deploy desde CI (hoy no hay nada desplegado) · P3 · 🧠
- La agenda del admin en el celular sale vacía los domingos: `daysOfWeek[new Date().getDay() - 1]` (`Appointments.jsx`) da -1 · P2 · 🤖
- `Appointments.jsx:119`: en 375 px, los turnos con nombres largos se salen de su tarjeta, que tiene alto fijo · P2 · 🤖
- Quitar `container_name` de `docker-compose.yml` para poder usar varios clones a la vez (y ajustar README, que lo nombra) · P3 · 🤖

## 🏁 Hecho reciente (máx. 10; las más viejas → archive/tasks/)
- T-034 · Tests de la ficha y la historia clínica · 2026-12-23 · [PR #34](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/34)
- T-033 · Tests de tratamientos y recetas · 2026-12-23 · [PR #33](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/33)
- T-032 · Cierre de la fase P0 y versión `v0.1.0` · 2026-12-23 · [PR #32](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/32)
- T-031 · El proyecto ya no supone que hay algo desplegado · 2026-12-23 · [PR #31](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/31)
- T-020 · App completa en contenedores (`--profile app`), y `verify.sh` y `dev.sh` completos · 2026-12-23 · [PR #28](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/28)
- T-030 · Un usuario desactivado no puede entrar ni seguir usando su sesión · 2026-12-23 · [PR #30](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/30)
- T-029 · Los turnos cancelados liberan el horario, y modificar uno controla que esté libre · 2026-12-23 · [PR #29](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/29)
- T-028 · Sesión vencida, mensajes del login, botón Atrás y pantallas del doctor sin paciente · 2026-12-22 · [PR #27](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/27)
- T-010 · Tests de punta a punta con Playwright y `scripts/e2e.sh` · 2026-12-23 · [PR #26](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/26)
