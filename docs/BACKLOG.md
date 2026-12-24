# Tablero
> Reglas: **una tarea a la vez** (máx. 1 PR de tarea abierto) · la **cola** está en orden de ejecución y ya respeta las dependencias: se toma siempre **la primera** ·
> si la primera no te corresponde (🧠 y sos el 🤖, o 👤), **no saltees** a la siguiente: avisá con el formato de "Traspasos" (`AGENTS.md` §1) y terminá ·
> las 👤 que no bloquean nada van al final con "(no bloquea la cola)" · una tarea con PR abierto o rama remota `*/T-NNN-*` está tomada ·
> cada **iteración** termina en un punto sano para pausar: al cerrarla, decidí si seguís o frenás ahí ·
> formato: `- T-NNN · Pn · S/M/L · 🤖 gratuito|🧠 frontera|👤 dueño · Título → [tarea](tasks/T-NNN-slug.md)`
> Próximo ID libre: T-085 (T-058 a T-084 están reservados)

## 🔨 En curso / en revisión (con su PR)
- (vacío)

## ✅ Listas (la cola)

- T-061 · P1 · M · 🧠 frontera · Desplegar en un solo Docker o en varios, sin perder los datos al reiniciar
- T-062 · P1 · S · 🧠 frontera · Limpiar el back: dependencias, clases y registros que sobran
- T-063 · P1 · S · 🧠 frontera · Ordenar los documentos y recortar el backlog

**Última etapa, después de cerrar y revisar dos veces todo lo anterior (no empezar antes):**
- T-064 · P3 · M · 🧠 frontera + 👤 dueño · Video tráiler y video de demostración general para YouTube

_Las iteraciones 1 a 6 están completas (la 6 hizo que las pantallas del doctor guarden de verdad): "Hecho reciente" y [archivo](archive/tasks/hecho.md)._

### Sin orden (no bloquean la cola)
- T-011 · P0 · S · 👤 dueño · Protección de `main` en GitHub → [tarea](tasks/T-011-owner-branch-protection.md)

## ⛔ Bloqueadas
- (vacío)

## 📥 Backlog (sin refinar: una línea, sin archivo de tarea todavía)
- Caracterización del resto: editar y desactivar doctores, y ver turnos (tratamientos y ficha: T-033 y T-034) · P1 · 🤖
- Resto de `npm audit` (Vite, Vitest, React Router y chatbot: versiones mayores) · P1 · 🧠
- Swagger UI no permite probar `addDocumentImages`: no declara `consumes = MULTIPART_FORM_DATA_VALUE` (antes de T-035 tampoco se podía) · P3 · 🤖
- `Appointment`, `Doctor` y `Patient` se incluyen entre sí en su `@ToString`: imprimir uno termina en `StackOverflowError`; excluir las relaciones · P3 · 🤖
- Adoptar los valores por defecto de Jackson 3 y quitar `use-jackson2-defaults` (T-042): antes, que `AvailableHours` no redefina `toString()`, que además rompe los horarios si se pide o se envía YAML · P3 · 🧠
- Java 21 como target (`java.version`), imagen `eclipse-temurin` en `Dockerfile` · P1 · 🧠
- Vite 5 → 7/8 (y con él Vitest 3 → 5, MSW 2 → 3), React 18 → 19, React Router 7 (6.30 ya avisa de los *future flags* en desarrollo), ESLint 9 flat config · P1 · 🧠
- Tailwind 3 → 4 · P1 · 🧠
- Quitar o reemplazar `react-simple-chatbot` (arrastra 8 de las 9 vulnerabilidades altas que deja T-022) · P1 · 🧠 · decisión del dueño
- Flyway + perfiles `dev`/`demo`/`prod`, `ddl-auto=validate`; quitar entonces el control de arranque de `JwtService` (T-026), que supone una sola instancia del back; el esquema de partida es el de Hibernate 7, que suma `UNIQUE` en `doctor_schedule`, `doctor_specialties` y `doctor_workdays` (T-042) · P1 · 🧠 · [ADR 0001](adr/0001-postgresql-as-only-database.md)
- Quitar driver MySQL y `javax.mail-api` · P1 · 🤖
- Logger en lugar de `System.out` y `printStackTrace`; niveles por perfil; no registrar `e.getMessage()` de errores de correo, que puede traer el email del paciente, ni el `documentType` rechazado (`PatientServiceImpl.java:120`), donde alguien puede haber cargado el número de documento · P1 · 🤖
- Avisar al admin si falla el email de bienvenida y ponerle tiempo límite al SMTP · P1 · 🤖
- `AuthorizationMatrixIT` detecta un endpoint sin regla, pero no uno sin fila en la matriz · P2 · 🧠
- Dos pedidos simultáneos pueden reservar el mismo horario (falta un índice único en la base, junto con Flyway), y cancelar y atender a la vez puede pisar un cambio con el otro (falta `@Version`) · P1 · 🧠
- «Nuevo turno»: si el doctor cambió sus días con la pantalla abierta, el 409 dice que el horario ya no está libre, aunque el motivo sea otro · P3 · 🤖
- Formateadores: Prettier (front) y Spotless (back) en un PR de solo formato · P1 · 🧠
- OWASP dependency-check en CI · P1 · 🧠
- Errores con `ProblemDetail` y sin try/catch en controllers · P1 · 🧠
- Test con servidor real del límite de subida (10 MB → 200, un byte más → 413); hoy se comprobó a mano · P3 · 🤖
- La API acepta un número donde va una opción (`"type": 0` en `updateFile` se guarda como `LABORATORY`): evaluar rechazarlo en todos los enums · P3 · 🤖
- «Estudios»: abrir «Corregir» o «Cargar estudio» con otro formulario a medio escribir descarta lo escrito sin avisar · P3 · 🤖
- `StudyForm.jsx` rechaza un PDF válido si el navegador no informa su tipo (`file.type` vacío) · P3 · 🤖
- Quien use la API directo con archivos mucho más grandes que el límite puede no ver el 413: evaluar `server.tomcat.max-swallow-size` · P3 · 🧠
- Corregir un estudio reemplaza los datos anteriores sin dejar registro, y restaurarlo borra quién lo había quitado: evaluar un historial de cambios de la ficha · P2 · 🧠
- Las entradas de la historia clínica no tienen fecha ni autor, y la base no garantiza su orden (falta `@OrderColumn` en `Patient.java`); los estudios tampoco guardan quién los cargó · P1 · 🧠
- Notas de la consulta: si el doctor sale de la pantalla mientras se guardan y falla, las notas se conservan pero nada le avisa · P3 · 🤖
- Los pedidos del front a la API no tienen límite de tiempo: si no responde, la pantalla queda cargando · P2 · 🧠
- Guardar una receta en un solo pedido: hoy son tres (receta, tratamiento y unirlos), y si se pierde la respuesta de uno, el reintento puede repetir ese paso · P2 · 🧠
- Al volver de la revisión de una receta para corregirla, el formulario aparece vacío · P3 · 🤖
- «Hoy» en las pantallas sale de la zona horaria del navegador y en la API, de `APP_TIME_ZONE`: desde otra zona se ofrecen horas que la API rechaza (`client/src/utils/dates.js`) · P3 · 🧠
- Por la API, un paciente puede cancelar un turno pasado sin atender, que así desaparece de la agenda (las pantallas no lo ofrecen): decidir si se rechaza · P3 · 🧠
- El paciente no puede cambiar la fecha de un turno: tiene que cancelarlo y pedir otro (en la API, mover es de doctores y admins) · P2 · 🧠
- Avisar al paciente por email cuando el doctor le reagenda o le agenda un turno: hoy solo lo ve al entrar · P2 · 🧠
- Al editar una receta, el 404 sin cuerpo no distingue si falta la receta o el medicamento (resolver con `ProblemDetail`) · P2 · 🧠
- «Historia clínica» para el paciente: decidir si ve las notas de sus consultas, que la API ya le permite leer · P2 · decisión del dueño
- Recuperar contraseña (endpoint + email) · P2 · 🧠
- Mailpit en docker-compose para probar emails en local · P2 · 🤖
- Paginación en listados (`getAll*`) y revisión de N+1 · P2 · 🧠
- Separar `AuthContext` de `DoctorContext`; cliente HTTP único · P2 · 🧠
- Inyección por constructor al tocar cada clase; `Clock` inyectado · P2 · 🤖
- `UserAccessIT`: falta el caso permitido de `addDocumentImages` (dueño y admin, con un archivo vacío para no usar Cloudinary) · P2 · 🤖
- Un archivo vacío en `addDocumentImages` guarda el texto «No hay imagen disponible» como si fuera la dirección de una imagen (`ImageHelper`) · P3 · 🤖
- Falta una forma de reactivar a un usuario desactivado (hoy, solo en la base) · P2 · 🧠
- El login de un usuario desactivado responde más rápido que el resto y deja deducir que la cuenta existe: controlar la baja después de la clave (`AppConfig.authenticationProvider`) · P2 · 🧠
- Impedir que se desactive o se borre (`deleteUser`) al último admin · P2 · 🧠
- Al borrar un usuario, las fotos de su documento quedan en Cloudinary · P2 · 🧠
- `addDocumentImages` con 51 imágenes o más da 413: Tomcat limita a 50 las partes de un envío (desde T-035). Avisarlo con un mensaje claro o subir el límite · P3 · 🤖
- `verify.sh` puede contar de más si un log guardado en los reportes contiene `<testcase ` (solo afecta el número que muestra) · P3 · 🤖
- Validar que lo que se sube como imagen lo sea (`ImageHelper`) · P1 · 🧠
- Rate limiting del login · P2 · 🧠
- JWT en `localStorage`: evaluar cookie httpOnly (ADR) · P2 · 🧠
- Partir `Routers.jsx` (441 líneas, casi todas repiten `PrivateRoute` y el menú de cada rol) · P3 · 🤖
- Newsletter de la landing: guardar los correos (hoy dice «Próximamente») · P3 · 🧠
- Si el navegador corta un pedido, el back lo registra como `ERROR Unexpected error`: tratar aparte `AsyncRequestNotUsableException` (`GlobalExceptionHandler`) · P3 · 🤖
- Overflow horizontal de la landing en 768 px · P3 · 🤖
- Lazy routes para bajar el bundle de 547 kB · P3 · 🤖
- Accesibilidad con axe en E2E · P3 · 🤖
- Capturas propias en `docs/images/`, badges de cobertura · P3 · 🤖
- Regla `no-console` en ESLint · P3 · 🤖
- Migrar el front a TypeScript (y quitar `eslint-disable react/prop-types`) · P3 · 🧠
- Licencia del proyecto · P3 · 👤 dueño
- Antes de volver a publicar (revisión del PR #31): con `CLIENT_URL` vacía el CORS rechaza todo sin avisar, y con barra final los emails enlazan a `//login`; `npm run build -- --mode staging` acepta la URL local de `client/.env`; `firebase.json` compila al desplegar y necesita `VITE_API_URL` exportada · P3 · 🧠
- Volver a publicar la app y automatizar el deploy desde CI (hoy no hay nada desplegado) · P3 · 🧠
- Quitar `container_name` de `docker-compose.yml` para poder usar varios clones a la vez (y ajustar README, que lo nombra) · P3 · 🤖
- Admin: editar y desactivar cuentas de pacientes y médicos; desactivar necesita antes cómo volver a activarlas, que falta en la API · P2 · 🧠
- Al crear una cuenta, buscar el correo y el documento repetidos entre todos los usuarios y contestar 409 con el motivo: hoy un médico con el correo de un paciente recibe un 500, y el 400 de pacientes incluye el texto del error de SQL · P2 · 🧠
- Accesibilidad: unir cada `FieldError` a su campo (`aria-describedby`, `aria-invalid`) y mover el foco al abrir y cerrar los formularios · P2 · 🧠
- La API pide 8 números en el documento para todos los tipos: no entran un pasaporte con letras ni un DNI de 7 · P2 · 🧠

## 🏁 Hecho reciente (máx. 10; las más viejas → archive/tasks/)
- T-060 · Quitar pantallas, accesos e imágenes que no funcionaban · 2026-12-24 · [PR #59](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/59)
- T-057 · Revisión final antes de publicar `v0.1.0` · 2026-12-23 · [PR #57](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/57)
- T-056 · Ingreso y página no encontrada claros, con las mismas piezas · 2026-12-23 · [PR #56](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/56)
- T-055 · El admin ve y agrega pacientes y médicos de verdad, con el menú compartido · 2026-12-23 · [PR #55](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/55)
- T-054 · Un doctor no ve el motivo de los turnos con otros doctores · 2026-12-23 · [PR #54](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/54)
- T-052 · Tratamiento, medicación y estudios reales para el paciente · 2026-12-23 · [PR #52](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/52)
- T-053 · Turnos de ejemplo al levantar la app · 2026-12-23 · [PR #53](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/53)
- T-050 · El doctor reagenda un turno · 2026-12-23 · [PR #51](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/51)
- T-051 · Inicio real del paciente y turnos con las mismas piezas · 2026-12-23 · [PR #50](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/50)
- T-049 · La agenda del admin muestra los turnos reales · 2026-12-23 · [PR #49](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/49)
