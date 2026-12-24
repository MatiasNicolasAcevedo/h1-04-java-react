# Setup detallado

Complementa el [paso a paso del README](../README.md#paso-a-paso); no lo repite.

## Variables de entorno

Hoy no hay nada desplegado: la columna «En un deploy» dice dónde iría cada valor si se vuelve a publicar.

En contenedores (`--profile app`) se leen los mismos dos archivos; solo `DB_URL` la fija `docker-compose.yml`, porque ahí la base se llama `db`. Compose interpreta los `$`: si ponés una contraseña propia con ese signo, en contenedores llega cambiada; usá otro símbolo.

### Back (`server/.env`, copiado de `server/.env.example`)

| Nombre | Para qué | Valor local | Obligatoria | En un deploy |
|---|---|---|---|---|
| `DB_URL` | JDBC de la base | `jdbc:postgresql://localhost:5432/justina` | sí | variables del servicio del back con los datos de la base de ahí |
| `DB_DRIVER_CLASS_NAME` | Driver JDBC | `org.postgresql.Driver` | sí | variables del servicio del back con los datos de la base de ahí |
| `DB_USER` / `DB_PASSWORD` | Credenciales de la base | `justina` / `justina` (las de `docker-compose.yml`) | sí | variables del servicio del back con los datos de la base de ahí |
| `DB_DIALECT` | Dialecto de Hibernate | `org.hibernate.dialect.PostgreSQLDialect` | sí | variables del servicio del back con los datos de la base de ahí |
| `SECRET` | Clave HMAC del JWT, **Base64 de ≥ 32 bytes** | valor de ejemplo del `.env.example` | sí | variables del servicio del back, con un valor propio y secreto |
| `MAIL_PORT` / `MAIL_USER` / `MAIL_PASSWORD` | SMTP de Gmail (`spring.mail.*`) | valores ficticios: la app arranca, el envío falla | sí (para arrancar) | variables del servicio del back, con un valor propio y secreto |
| `CLOUDINARY_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Subida de imágenes | valores ficticios: la subida falla | sí (para arrancar) | variables del servicio del back, con un valor propio y secreto |
| `SEED_DEFAULT_PASSWORD` | Contraseña de todos los usuarios de ejemplo. En un deploy público tiene que ser propia y secreta | valor de ejemplo del `.env.example` | sí (sin ella el back no arranca) | variables del servicio del back, con un valor propio y secreto |
| `CLIENT_URL` | Dirección del front, sin barra final: único origen que acepta el CORS y enlace de los emails de bienvenida | `http://localhost:5173` | no (sin ella usa ese mismo valor) | variables del servicio del back, con la dirección del front publicado |
| `APP_TIME_ZONE` | Zona horaria de los pacientes y doctores: decide qué día y hora es al pedir un turno | `America/Argentina/Buenos_Aires` | no (sin ella usa ese mismo valor) | variables del servicio del back, solo si la app se usa en otra zona |
| `GROQ_API_KEY` | Dictado de las notas con Groq (ver [Dictado por voz](#dictado-por-voz-opcional)) | vacía: apagado | no | variables del servicio del back, secreta |
| `KEEP_ALIVE_ENABLED` | Con `true`, el back llama a su propia URL pública cada 14 min. Solo para publicarlo donde un servidor sin uso se apaga | `false` | no (sin ella no hay ping) | variables del servicio del back, solo si se duerme sin uso |
| `KEEP_ALIVE_URL` | URL base a la que llama ese ping, sin barra final | sin definir | solo con `KEEP_ALIVE_ENABLED=true` | variables del servicio del back, solo si se duerme sin uso |

- Cómo se cargan: `application.properties:1` importa `server/.env` (`optional:file:.env`), con la ruta **relativa a la carpeta desde donde se arranca**: hay que arrancar desde `server/`. Si no existe, valen las variables exportadas. Una variable exportada en la shell le gana al archivo.
- Alternativa sin archivo: exportar las variables en la shell.
- Generar un `SECRET` propio: `openssl rand -base64 48`.
- La contraseña inicial de un doctor o paciente nuevo es aleatoria y viaja solo en el email de bienvenida. Sin email configurado nadie la conoce: un admin fija otra con `PUT /v1/api/users/updateUserPassword/{id}`.
- Para emails reales con Gmail hace falta una *contraseña de aplicación* de la cuenta. Para imágenes, una cuenta de Cloudinary.

### Front (`client/.env`, copiado de `client/.env.example`)

| Nombre | Para qué | Valor local | Obligatoria | En un deploy |
|---|---|---|---|---|
| `VITE_API_URL` | URL base de la API, sin barra final | `http://localhost:8080` | en desarrollo no (usa ese mismo valor); en `npm run build` sí | exportada al compilar (ver «Publicar») |
| `VITE_DEMO_PASSWORD` | Contraseña que completan los botones de demo del login: la misma de `SEED_DEFAULT_PASSWORD` | valor de ejemplo del `.env.example` | no (sin ella los botones no se muestran) | no definirla: cualquiera la puede leer |

- `VITE_API_URL` se lee en un solo lugar: `client/src/services/api.js`.
- `npm run build` no usa los valores de `client/.env`: `client/.env.production` los vacía. Hay que exportar `VITE_API_URL`; sin ella falla y dice qué falta. Vite copia los valores `VITE_*` al bundle, así que ahí no van secretos.
- Después de cambiar `client/.env` hay que reiniciar `npm run dev`.

## Publicar (opcional)

Hoy no hay nada desplegado. Antes el back estaba en Render (`server/Dockerfile`) y el front en Firebase Hosting (`client/firebase.json`); los dos archivos se conservan. Para volver a publicar, ahí o en otro servicio:

1. **Back:** definir en el servicio todas las variables obligatorias de la tabla, con valores propios. `SECRET` y `SEED_DEFAULT_PASSWORD` nunca los de `server/.env.example`, que son públicos. `CLIENT_URL` es la dirección del front publicado: sin ella el navegador rechaza los pedidos.
2. **Front:** `VITE_API_URL=https://<dirección del back> npm run build` y subir `client/dist/`.
3. Solo si el servicio apaga el back cuando no se usa: `KEEP_ALIVE_ENABLED=true` y `KEEP_ALIVE_URL` con la dirección pública del back.
4. La app se puede instalar desde el navegador (`/download`, `client/public/manifest.webmanifest`) solo si el front se sirve con HTTPS o en `localhost`.

Cada arranque del back borra la base y recarga los datos de ejemplo (`ddl-auto=create-drop`): hasta resolverlo ([ADR 0001](adr/0001-postgresql-as-only-database.md)), no cargar datos reales.

## Dictado por voz (opcional)

El doctor puede dictar las notas de la consulta. Sin configurar nada funciona el reconocimiento del navegador, si lo tiene (Chrome, Edge y Safari). Con una clave de [Groq](https://console.groq.com/docs/speech-to-text) funciona también en Firefox y no depende del navegador:

1. Entrá a https://console.groq.com/keys, creá una cuenta y tocá *Create API Key*.
2. En la configuración de esa cuenta, *Data Controls*, activá [*Zero Data Retention*](https://console.groq.com/docs/your-data). Por defecto Groq no guarda el audio, pero puede hacerlo hasta 30 días si investiga una falla o un abuso.
3. Pegá la clave en `server/.env`, en `GROQ_API_KEY=`, y reiniciá el back. No la pongas en `client/.env`: lo que va ahí lo puede leer cualquiera.
4. Entrá como doctor e iniciá una consulta: el aviso debajo de «Dictar las notas» tiene que nombrar a Groq.

- **Costo:** `whisper-large-v3` cuesta USD 0,111 por hora de audio, con un mínimo de 10 segundos por dictado; hay un plan gratuito con límites (precios de 2026-12).
- **Privacidad:** el audio sale a un servicio externo de Estados Unidos. Justina no guarda ni registra el audio, y se lo avisa al doctor antes de dictar. Con pacientes reales, antes hay que revisar la ley de protección de datos que corresponda.
- El navegador solo da acceso al micrófono en `localhost` o con HTTPS: en `http://192.168…` el botón no aparece.
- Para apagarlo, vaciá la variable y reiniciá.
- Si falla, el log del back dice `Groq answered <código>`: 401 es una clave inválida y 429, el límite del plan.

## Correr sin Docker

Con un PostgreSQL 16 instalado localmente:

```bash
sudo -u postgres psql -c "CREATE USER justina WITH PASSWORD 'justina';" -c "CREATE DATABASE justina OWNER justina;"
```

y usar el mismo `server/.env`. Con MySQL 8 también funciona cambiando `DB_URL` (`jdbc:mysql://localhost:3306/justina`), `DB_DRIVER_CLASS_NAME` (`com.mysql.cj.jdbc.Driver`) y `DB_DIALECT` (`org.hibernate.dialect.MySQLDialect`) — ⚠️ no verificado (la base de producción es PostgreSQL).

## Datos de ejemplo
- `spring.jpa.hibernate.ddl-auto=create-drop`: **cada arranque borra y recrea el esquema** y vuelve a cargar el seed (`server/.../data/`). Para "resetear datos", reiniciá el back.
- Usuarios: `admin1..5@admin.com`, `doctor1@doctor.com` (y otros doctores), `juan@patient.com`, `maria@patient.com`, `carlos@patient.com`, … Contraseña de todos: `SEED_DEFAULT_PASSWORD` de `server/.env`.
- Turnos: pasados, de hoy y próximos, calculados según el día en que arranca el back y los días que atiende cada doctor (`DataLoaderAppointment.java`). `doctor1@doctor.com` atiende lunes, miércoles y viernes: los demás días, su agenda de hoy está vacía y ofrece ir al próximo turno.

## IDE
- **IntelliJ IDEA:** abrir `server/` como proyecto Maven; SDK 21; habilitar *annotation processing* (Lombok). Run configuration de `ServerApplication` con *Working directory* `server/`: así lee `server/.env`.
- **VS Code:** extensiones *Extension Pack for Java*, *Spring Boot Extension Pack*, *ESLint*, *Tailwind CSS IntelliSense*, *EditorConfig*. Para el back, en `launch.json`: `"cwd": "${workspaceFolder}/server"`.

## Debugging
- Back con debugger remoto: `./mvnw spring-boot:run "-Dspring-boot.run.jvmArguments=-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005"` y conectar el IDE al puerto 5005.
- Logs: nivel INFO. Para ver más, arrancá con una variable, p. ej. `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=DEBUG` (pedidos y respuestas) o `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_SECURITY=DEBUG` (401/403). **Solo en tu compu:** en DEBUG quedan escritos contraseñas inválidas, tokens y datos de pacientes. Logs de `dev.sh` en `.dev-logs/`.
- Front: React DevTools; la sesión está en `localStorage["authData"]`.

## Agentes
Ejecutores y traspasos: `AGENTS.md` §1. Matriz de revisión: `CONTRIBUTING.md` §4.

### 🤖 Agente gratuito (IntelliJ IDEA, modelo Qwen)
- **Archivo de contexto:** ⚠️ no verificado directamente (las páginas de JetBrains están bloqueadas por el proxy del entorno donde se escribió esto; dato tomado de resultados de búsqueda de la ayuda oficial, 2026-10). El **chat de AI Assistant** aplica *project rules* de `.aiassistant/rules/*.md`; los **agentes** (Junie y los agentes ACP) leen `AGENTS.md` (Junie: *Guidelines path* configurable, por defecto `.junie/guidelines.md`). Por eso:
  - `.aiassistant/rules/agents.md` es un puntero de una línea a `AGENTS.md`. Confirmá en *Settings → Tools → AI Assistant → Rules* que figure con tipo **Always**.
  - Si usás Junie: *Settings → Tools → Junie → Guidelines path* = `AGENTS.md`.
  - En todos los casos, la **frase de arranque** cubre la duda: «Leé `AGENTS.md` y seguí `docs/agents/implementer.md`».
- **Chat nuevo** (una tarea = un chat; también es la forma de "compactar"): en la ventana de AI Chat, botón **+ / New Chat**. No reutilices un chat de otra tarea.
- **Modo:** elegí el modo **agente** (el que edita archivos y corre comandos), no el de solo chat. Los nombres exactos del selector cambian entre versiones.
- **Terminal:** el agente pide permiso para cada comando; aprobá los de `AGENTS.md` §3 y los `git` de lectura. No le des aprobación automática para todo (*brave mode* o similar): nunca debe correr `git push` a `main`, `--force` ni `docker compose down -v`.
- **Contexto efectivo supuesto:** ~64K tokens. Las tareas 🤖 están dimensionadas para usar < 40 %.
- **Git y PR:** no tiene `gh` ni MCP de GitHub; usa `git` en la terminal del IDE con tus credenciales (las del IDE o el *credential helper*). Empuja su rama con `git push -u origin <rama>` y te deja el **link de comparación** `https://github.com/MatiasNicolasAcevedo/h1-04-java-react/compare/main...<rama>?expand=1` con título y cuerpo listos: **vos abrís el PR** (en draft) y pegás sus comentarios de revisión. Para ver ramas usa `git ls-remote --heads origin`; para leer un diff, `git diff main...origin/<rama>`.

### 🧠 Modelo de frontera (Claude Code)
- Lee `CLAUDE.md` → `@AGENTS.md`. `.claude/settings.json` permite sin preguntar los comandos seguros (verify, tests, lint, `git status/diff/log/show`, `gh pr view/list/diff/checks`) y niega push forzado, push a `main` y leer `.env`.
- **GitHub:** `gh` CLI autenticado (`gh auth login`) o MCP de GitHub. Con una sola cuenta no se puede aprobar el propio PR: la revisión es un comentario con veredicto. Opcional: cuenta bot o GitHub App solo para revisar.
- Compactar: `/compact` con la instrucción de `AGENTS.md` §5.
- Atajos del repo (`.claude/skills/`): `/estado`, `/tarea [T-NNN]`, `/revisar N`.

### Claude Code en la nube
Diferencias con una compu propia (comprobadas el 2026-12-22):
- **`gh pr …` responde 403** (usa GraphQL). Equivalentes REST:

| En vez de | Usá |
|---|---|
| `gh pr list` | `gh api 'repos/{owner}/{repo}/pulls?state=open' --jq '.[].html_url, .[].head.ref'` |
| `gh pr view N` | `gh api 'repos/{owner}/{repo}/pulls/N'` y `gh api 'repos/{owner}/{repo}/issues/N/comments'` |
| `gh pr diff N` / `checkout N` | `git fetch origin <rama>` + `git diff origin/main...origin/<rama>` / `git switch <rama>` |
| `gh pr checks N` | `gh api 'repos/{owner}/{repo}/commits/<sha>/check-runs' --jq '.check_runs[].name, .check_runs[].conclusion'` |
| — si sale vacío | puede ser un workflow que no arrancó: `gh api 'repos/{owner}/{repo}/actions/runs?branch=<rama>' --jq '.workflow_runs[].conclusion'` |
| `gh pr create --draft` | `gh api 'repos/{owner}/{repo}/pulls' -f title='…' -f head='<rama>' -f base=main -F draft=true -F body=@cuerpo.md` |
| `gh pr ready N` | `gh api -X POST 'repos/{owner}/{repo}/pulls/N/ccr/ready_for_review'` |
| `gh pr comment N` | `gh api 'repos/{owner}/{repo}/issues/N/comments' -F body=@review.md` |

- **Docker arranca apagado:** corré `dockerd` en segundo plano antes de `docker compose` o de Testcontainers.
- **Maven Central puede dar 429** (`Failed to fetch …maven-3.9.7-bin.zip`): reintentá, o usá el espejo de Google. Para el wrapper: `export MVNW_REPOURL=https://maven-central.storage-download.googleapis.com/maven2`. Para las dependencias: un `settings.xml` fuera del repo con un `<mirror>` de `central` a esa misma URL y `export MAVEN_ARGS="-s /ruta/settings.xml"`.
- **La rama viene asignada** (`claude/…`): ver `docs/agents/implementer.md` §4.

## Problemas del entorno
Ver la tabla del [README](../README.md#problemas-frecuentes). Además:
- `docker compose` no existe → Docker viejo con `docker-compose` v1: actualizar Docker.
- `sdk env install` no encuentra `21.0.12-tem` → `sdk list java`, elegir el Temurin 21 más nuevo y actualizar `.sdkmanrc` en un PR.
