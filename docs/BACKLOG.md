# Tablero
> Reglas: **una tarea a la vez** (máx. 1 PR de tarea abierto) · la **cola** está en orden de ejecución y ya respeta las dependencias: se toma siempre **la primera** ·
> si la primera no te corresponde (🧠 y sos el 🤖, o 👤), **no saltees** a la siguiente: avisá con el formato de "Traspasos" (`AGENTS.md` §1) y terminá ·
> las 👤 que no bloquean nada van al final con "(no bloquea la cola)" · una tarea con PR abierto o rama remota `*/T-NNN-*` está tomada ·
> cada **iteración** termina en un punto sano para pausar: al cerrarla, decidí si seguís o frenás ahí ·
> formato: `- T-NNN · Pn · S/M/L · 🤖 gratuito|🧠 frontera|👤 dueño · Título → [tarea](tasks/T-NNN-slug.md)`
> Próximo ID libre: T-087

## 🔨 En curso / en revisión (con su PR)
- T-086 · P2 · S · 🧠 frontera · Accesibilidad de la agenda: nombres de los días y títulos → [tarea](tasks/T-086-agenda-accessibility.md)

## ✅ Listas (la cola)

- (vacía: la iteración 7, de cierre, está completa)

**Última etapa, después de cerrar y revisar dos veces todo lo anterior (no empezar antes):**
- T-064 · P3 · M · 🧠 frontera + 👤 dueño · Video tráiler y video de demostración para YouTube → [tarea](tasks/T-064-videos.md)

_Las iteraciones 1 a 7 están completas: "Hecho reciente" y [archivo](archive/tasks/hecho.md)._

### Sin orden (no bloquean la cola)
- T-011 · P0 · S · 👤 dueño · Protección de `main` en GitHub → [tarea](tasks/T-011-owner-branch-protection.md)

## ⛔ Bloqueadas
- (vacío)

## 📥 Backlog (sin refinar: una línea, sin archivo de tarea todavía)
_Recortado en T-063: quedó lo que mejora la app o su mantenimiento. Los detalles chicos que salieron están en el [historial](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/blob/308edcba1f298e0b8fd05603c19da4b54978c88c/docs/BACKLOG.md)._

**Lo que nota quien usa la app**
- Al crear una cuenta con un correo o un documento repetido, contestar 409 con el motivo: hoy un médico con el correo de un paciente recibe un 500, y el 400 de pacientes incluye el texto del error de SQL · P2 · 🧠
- El documento pide 8 números para todos los tipos: no entran un pasaporte con letras ni un DNI de 7 · P2 · 🧠
- Al volver de la revisión de una receta para corregirla, el formulario aparece vacío · P2 · 🤖
- Recuperar la contraseña desde el ingreso (endpoint + email) · P2 · 🧠
- Admin: editar, desactivar y reactivar cuentas (reactivar falta en la API), sin poder dejar la app sin admins · P2 · 🧠
- Avisar al admin si falla el email de bienvenida, y al paciente cuando le agendan o reagendan un turno · P2 · 🧠
- El paciente no puede cambiar la fecha de un turno: tiene que cancelarlo y pedir otro · P2 · 🧠
- «Pre-Consulta» no avisa si los tratamientos no se pudieron cargar · P3 · 🤖
- «Estudios»: abrir otro formulario descarta lo escrito sin avisar, y un PDF se rechaza si el navegador no informa su tipo · P3 · 🤖
- Los pedidos a la API no tienen límite de tiempo: si no responde, la pantalla queda cargando · P2 · 🧠
- Accesibilidad: al elegir la fecha de un turno, los títulos «Día» y «Horario» saltean un nivel en la pantalla del paciente; unir cada error a su campo, mover el foco al abrir y cerrar formularios, y controlarla con axe en los E2E · P2 · 🧠
- Dictado con el navegador (sin clave de Groq): probarlo en Chrome para Android, donde puede repetir palabras · P3 · 👤 dueño

**Datos y seguridad**
- Flyway con `ddl-auto=validate`; el esquema de partida es el de Hibernate 7 · P1 · 🧠 · [ADR 0001](adr/0001-postgresql-as-only-database.md)
- Dos pedidos simultáneos pueden reservar el mismo horario (índice único, con Flyway), y cancelar y atender a la vez puede pisar un cambio (`@Version`) · P1 · 🧠
- La historia clínica no guarda fecha ni autor de cada entrada ni asegura su orden; los estudios no guardan quién los cargó ni sus cambios · P1 · 🧠
- Guardar una receta en un solo pedido: hoy son tres, y un reintento puede repetir un paso · P2 · 🧠
- Imágenes del documento: comprobar que lo sean, rechazar las vacías y borrarlas de Cloudinary con el usuario · P1 · 🧠
- Login: límite de intentos, y que una cuenta desactivada no se distinga por el tiempo de respuesta · P2 · 🧠
- La API deja que un paciente cancele un turno pasado sin atender, y acepta un número donde va una opción · P3 · 🧠
- JWT en `localStorage`: evaluar cookie httpOnly (ADR) · P2 · 🧠

**Plataforma y código**
- Vite 5 → 7/8 (con Vitest y MSW), React 19, React Router 7, ESLint 9: resuelve lo que queda de `npm audit` · P1 · 🧠
- Java 21 como target · Tailwind 4 · valores por defecto de Jackson 3 (antes, que `AvailableHours` no redefina `toString()`) · P2 · 🧠
- Errores con `ProblemDetail` y sin try/catch en los controllers · P1 · 🧠
- Tests: editar y desactivar doctores; que `AuthorizationMatrixIT` detecte un endpoint sin fila en la matriz · P2 · 🧠
- Separar `AuthContext` de `DoctorContext`, un solo cliente HTTP y partir `Routers.jsx` · P2 · 🧠
- Análisis de dependencias del back en CI (OWASP dependency-check) · P1 · 🧠
- Paginación en los listados (`getAll*`) y revisión de N+1 · P2 · 🧠
- Prettier y Spotless en un PR de solo formato · badges de cobertura · P3 · 🧠
- Licencia del proyecto · P3 · 👤 dueño

## 🏁 Hecho reciente (máx. 10; las más viejas → archive/tasks/)
- T-085 · Segundo chequeo final antes de `v0.1.0` · 2026-12-24 · [PR #66](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/66)
- T-063 · Ordenar los documentos y recortar el backlog · 2026-12-24 · [PR #65](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/65)
- T-062 · Limpiar el back: dependencias, clases y registros que sobraban · 2026-12-24 · [PR #64](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/64)
- T-080 · Dictar las notas de la consulta con Groq (opcional) · 2026-12-24 · [PR #63](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/63)
- T-075 · Manual de usuario y ayuda en cada pantalla · 2026-12-24 · [PR #60](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/60)
- T-061 · Desplegar en un solo Docker o en varios, sin perder los datos · 2026-12-24 · [PR #62](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/62)
- T-070 · Landing y página de instalación nuevas, con pantallas reales · 2026-12-24 · [PR #61](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/61)
- T-058 · El paciente lee su historia clínica · 2026-12-24 · [PR #58](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/58)
- T-060 · Quitar pantallas, accesos e imágenes que no funcionaban · 2026-12-24 · [PR #59](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/59)
- T-057 · Revisión final antes de publicar `v0.1.0` · 2026-12-23 · [PR #57](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/57)
