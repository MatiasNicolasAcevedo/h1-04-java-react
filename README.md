<h1 align="center">💓 Justina.io</h1>

<p align="center">Plataforma web para la gestión médica de pacientes trasplantados y la coordinación entre pacientes, doctores e instituciones.<br>MVP creado por el equipo <b>h1-04-java-react</b> en la hackatón de <a href="https://www.nocountry.tech/">No Country</a>.<br><sub>Fork de <a href="https://github.com/No-Country-simulation/h1-04-java-react">No-Country-simulation/h1-04-java-react</a>, donde está el historial completo de commits del equipo.</sub></p>

<p align="center">
  <a href="https://github.com/MatiasNicolasAcevedo/h1-04-java-react/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MatiasNicolasAcevedo/h1-04-java-react/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Java 17+" src="https://img.shields.io/badge/Java-17%2B-007396?logo=openjdk&logoColor=white">
  <img alt="Spring Boot 4.2" src="https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?logo=springboot&logoColor=white">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="PostgreSQL 16" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white">
</p>

<p align="center">
  <a href="https://youtu.be/RtNjyRXNGm8"><img src="https://github.com/user-attachments/assets/95a4cb0c-9a31-4bda-a6d5-7e48764cdcaf" alt="Video de demostración de Justina.io" width="640"></a>
</p>

## Qué problema resuelve

Justina.io (por la [Ley Justina](https://www.argentina.gob.ar/sites/default/files/ley-27447.pdf) de donación de órganos) busca agilizar el seguimiento de pacientes trasplantados: turnos, tratamientos, recetas e historia clínica en un solo lugar, con una vista para cada rol.

**Funcionalidades** (✅ funciona con el back · 🚧 necesita configuración propia · 🧪 experimental):

- ✅ Autenticación con JWT y redirección por rol (administrador, doctor, paciente).
- ✅ API de usuarios, doctores, pacientes, turnos, tratamientos, recetas, medicamentos, laboratorios, financiadores e instituciones ([Swagger](#levantar-el-proyecto-en-local) en local).
- ✅ Agenda de turnos para los tres roles, con turnos de ejemplo alrededor del día en que se levanta el back.
- ✅ Consulta del doctor: notas en la historia clínica, recetas, estudios y próximo turno. El paciente ve su tratamiento, su medicación, sus estudios y su historia clínica.
- ✅ Listas y altas de pacientes y médicos por el administrador.
- ✅ Documentación sobre trasplante cruzado para el administrador.
- ✅ Email de bienvenida con la contraseña de cada cuenta nueva. En local llega a un buzón de prueba, http://localhost:8025; para enviarlos de verdad, [configurá tu correo](docs/SETUP.md#variables-de-entorno).
- 🚧 Fotos del documento (Cloudinary, solo por la API): requieren una cuenta propia.
- 🧪 Dictado por voz de las notas de la consulta: con [Groq](docs/SETUP.md#dictado-por-voz-opcional) si se configura una clave; si no, con el [reconocimiento de voz del navegador](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition#browser_compatibility).

**Cómo se usa:** [manual de usuario](docs/MANUAL.md), con capturas para paciente, doctor y administrador. En la app se abre desde «Ayuda» o en `/manual`, sin necesidad de una cuenta.

Estado detallado y próximos pasos: [docs/STATUS.md](docs/STATUS.md) · [docs/ROADMAP.md](docs/ROADMAP.md).

## Stack

| Parte | Tecnologías |
|---|---|
| Back (`server/`) | Java 17 (corre con 17+; probado con 21), Spring Boot 4.2.1, Spring Security + JWT (jjwt 0.13), Spring Data JPA/Hibernate, PostgreSQL 16, springdoc-openapi 3.3, Lombok, Maven 3.9 (wrapper) |
| Front (`client/`) | React 18.3, Vite 5.4, React Router 6.30, Tailwind CSS 3.4, Formik, JavaScript |
| Infra | Docker: todo en un contenedor o por partes ([cómo desplegarla](docs/DEPLOY.md)) |

Arquitectura, modelo de datos y endpoints: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Levantar el proyecto en local

### Prerrequisitos

| Herramienta | Versión | Cómo comprobarla | Cómo instalarla |
|---|---|---|---|
| Git | cualquiera | `git --version` | https://git-scm.com/downloads |
| Java (JDK) | 21 (mínimo 17) | `java -version` | [SDKMAN](https://sdkman.io/): `sdk env install` en la raíz del repo (usa `.sdkmanrc`), o [Temurin](https://adoptium.net/) |
| Node.js | 22 (con npm 10) | `node -v` | [nvm](https://github.com/nvm-sh/nvm): `nvm install` en la raíz del repo (usa `.nvmrc`) |
| Docker + Compose v2 | Docker 24+ | `docker compose version` | [Docker Desktop](https://www.docker.com/products/docker-desktop/) o Docker Engine |
| curl | cualquiera | `curl --version` | viene con macOS, Linux y Windows 10+ |

No hace falta instalar Maven ni PostgreSQL: se usan el wrapper `./mvnw` y un contenedor.

¿Querés publicarla en un servidor? Seguí [docs/DEPLOY.md](docs/DEPLOY.md). Para usarla en tu compu hay dos formas: la **opción A** solo necesita Git y Docker, y sirve para ver la app andando. La **opción B** usa Java y Node de tu compu, y es la cómoda para programar: los cambios del front se ven al guardar.

### Configurar variables de entorno

Los valores de ejemplo sirven tal cual para desarrollo local: alcanza con copiarlos.

| Ejemplo | Copiar a | Quién lo lee | Qué contiene |
|---|---|---|---|
| `server/.env.example` | `server/.env` | el back, y el contenedor `server` | base de datos, clave del token, email, imágenes y contraseña de los usuarios de ejemplo |
| `client/.env.example` | `client/.env` | Vite (el front), y el contenedor `client` | URL de la API y contraseña de los botones de demo |

Qué es cada variable: [docs/SETUP.md](docs/SETUP.md#variables-de-entorno).

### Opción A · Todo en contenedores

Desde la raíz del repo ([clonado](#paso-a-paso) como en el paso 1):

```bash
cp server/.env.example server/.env
```

```bash
cp client/.env.example client/.env
```

```bash
docker compose --profile app up -d --build
```

**Resultado esperado:** la primera vez tarda unos minutos por las descargas. Después, `docker compose --profile app ps` muestra `db`, `mail`, `server` y `client` con estado `Up`. A los ~20 s abrí http://localhost:5173/login y entrá con el botón **Doctor**, o con los usuarios del [paso 6](#paso-a-paso). La API queda en http://localhost:8080/swagger-ui/index.html.

- Ver los logs del back: `docker compose logs -f server`.
- Después de cambiar código, repetí el `up -d --build`.
- Apagar todo y borrar los datos: `docker compose --profile app down -v` (sin `-v`, los datos de la base quedan).

### Opción B · Inicio rápido con Java y Node

Desde la raíz del repo:

```bash
./scripts/dev.sh
```

**Resultado esperado:** al cabo de ~30 s (más la primera vez, por las descargas) aparece el cuadro `Justina.io running locally` con las URLs. Abrí http://localhost:5173. `Ctrl+C` apaga todo. Si la base quedó encendida, `./scripts/dev.sh --down` la apaga.

### Paso a paso

Es lo mismo que hace `./scripts/dev.sh`, explicado. Usá **dos terminales**: una para el back y otra para el front.

**1. Clonar el repositorio.**

```bash
git clone https://github.com/MatiasNicolasAcevedo/h1-04-java-react.git
```

```bash
cd h1-04-java-react
```

Resultado esperado: `ls` muestra `client/`, `server/`, `scripts/`, `docs/` y `docker-compose.yml`.

**2. Comprobar las versiones de Java y Node** (desde la raíz del repo).

```bash
java -version
```

```bash
node -v
```

Resultado esperado: `openjdk version "21...` (o 17+) y `v22.x`. Si no coinciden, usá `sdk env install` y `nvm install` (ver Prerrequisitos).

**3. Crear el archivo de variables del back** (desde la raíz del repo). Los valores de ejemplo sirven tal cual para desarrollo local.

```bash
cp server/.env.example server/.env
```

Resultado esperado: existe `server/.env`. Qué es cada variable: [docs/SETUP.md](docs/SETUP.md#variables-de-entorno).

**4. Levantar la base de datos y el buzón de prueba** (desde la raíz del repo).

```bash
docker compose up -d --wait db mail
```

Resultado esperado: termina con `Container justina-db Healthy`. Comprobalo con:

```bash
docker compose ps
```

Debe mostrar `justina-db` con estado `Up ... (healthy)`.

**5. Levantar el back** (terminal 1, desde la raíz del repo; queda corriendo).

```bash
cd server
```

```bash
./mvnw spring-boot:run
```

Resultado esperado: el log termina con `Started ServerApplication in ... seconds`. El back lee `server/.env` solo, siempre que lo arranques desde `server/`. Cada arranque recrea la base y carga los datos de ejemplo.

Comprobalo desde otra terminal:

```bash
curl http://localhost:8080/v1/api/render/health
```

Debe responder `Server is awake and running!`. La documentación de la API queda en http://localhost:8080/swagger-ui/index.html.

**6. Iniciar sesión con un usuario de prueba** (terminal 2, desde la raíz del repo). Usuarios de ejemplo: `admin1@admin.com` (admin), `doctor1@doctor.com` (doctor) y `juan@patient.com` (paciente). Todos usan la contraseña de `SEED_DEFAULT_PASSWORD`, en `server/.env`. Este comando la lee de ahí y prueba el login del admin:

```bash
PASS=$(sed -n 's/^SEED_DEFAULT_PASSWORD=//p' server/.env) && curl -s -X POST http://localhost:8080/v1/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin1@admin.com\",\"password\":\"$PASS\"}"
```

Resultado esperado: un JSON con `"message":"Welcome to Justina.io"`, `"role":"ADMIN"` y un `token`.

**7. Levantar el front** (terminal 2, desde la raíz del repo; queda corriendo). El primer comando crea el archivo de variables que apunta el front a tu back local.

```bash
cp client/.env.example client/.env
```

```bash
cd client
```

```bash
npm ci
```

```bash
npm run dev
```

Resultado esperado: `VITE v5... ready` y `Local: http://localhost:5173/`. Abrí esa URL: se ve la landing de Justina.io. En `/login` podés entrar con los usuarios del paso 6: el doctor va a `/doctorPatient`, el paciente a `/patient` y el admin a `/admin`.

**8. Correr los controles de calidad** (desde la raíz del repo).

```bash
./scripts/verify.sh
```

Resultado esperado: un resumen `server: ... client: ...` y `RESULT: ✅ PASS`.

**9. Apagar todo.** `Ctrl+C` en las terminales del back y del front, y desde la raíz del repo:

```bash
docker compose down
```

Resultado esperado: `Container justina-db Removed`. Para borrar también los datos de la base (volumen):

```bash
docker compose down -v
```

### Windows

- Corré los comandos en **Git Bash** o **WSL** (los scripts `scripts/*.sh` son de bash). Docker Desktop debe estar abierto.
- En PowerShell o CMD el paso 5 es: `.\mvnw.cmd spring-boot:run` y el paso 3 es `copy server\.env.example server\.env`. ⚠️ No verificado en Windows.
- Antes de clonar, `git config --global core.autocrlf input`: si Git convierte los fines de línea a CRLF, `mvnw` y los scripts fallan (también al construir la imagen de la opción A) con `bad interpreter` o `not found`. Si ya clonaste, cambialo y volvé a clonar.
- El paso 6 usa `sed`: en PowerShell copiá la contraseña de `server/.env` o usá Swagger UI.

### Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `./mvnw: Permission denied` | El wrapper perdió el permiso de ejecución | `chmod +x server/mvnw` |
| `Could not resolve placeholder 'SECRET'` | El back no leyó `server/.env` | Crear `server/.env` (paso 3) y arrancar desde `server/` (paso 5) |
| `Could not resolve placeholder 'SEED_DEFAULT_PASSWORD'` | Tu `server/.env` es anterior a esa variable | Copiarla de `server/.env.example`. Para ver los botones de demo del login, copiar también `VITE_DEMO_PASSWORD` de `client/.env.example` a `client/.env` |
| Los emails no llegan a http://localhost:8025 | Tu `server/.env` es anterior al buzón de prueba | Copiar las variables `MAIL_…` de `server/.env.example` |
| `Connection to localhost:5432 refused` | La base no está levantada | `docker compose up -d --wait db` |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | Hay otro PostgreSQL local en el 5432 | Detenerlo (p. ej. `sudo service postgresql stop`) o cambiar el puerto en `docker-compose.yml` (`"5433:5432"`) y en `DB_URL` de `server/.env` |
| `Port 8080 was already in use` | Otra app usa el 8080 | Cerrarla, o arrancar el back con `SERVER_PORT=8081 ./mvnw spring-boot:run` y cambiar `VITE_API_URL` en `client/.env` |
| `429 Too Many Requests` al bajar `postgres:16-alpine` | Límite de descargas anónimas de Docker Hub | `docker login`, o esperar y reintentar |
| `./mvnw … did not complete successfully` al construir los contenedores | Se cortó o se limitó una descarga de Maven Central | Repetir el mismo comando |
| `release version 17 not supported` | Java menor a 17 | Instalar Java 21 (Prerrequisitos) |
| El login en la pantalla falla o da error de CORS | El back no está levantado, `VITE_API_URL` apunta a otro lado o el front no corre en el puerto 5173 (el único local que acepta el CORS) | Revisar el paso 5 y `client/.env`, y reiniciar `npm run dev` después de cambiarlo |

Más detalle (variables, sin Docker, IDE, debugging): [docs/SETUP.md](docs/SETUP.md).

_Verificado el 2026-12-24 en Linux (Ubuntu 24.04) con Java 21 y Node 22, en un clon nuevo._

## Tests y calidad

- `./scripts/verify.sh` es el control único: build + lint + tests del back y del front (`./scripts/verify.sh --server` o `--client` para una sola parte). Los logs quedan en `.verify-logs/`.
- `./scripts/e2e.sh` prueba la app completa en un navegador (Chromium), en tamaño escritorio y celular: levanta base, back y front, corre los tests y apaga todo. Necesita los puertos 8080 y 5173 libres, así que cerrá antes `dev.sh`. Si algo falla, el reporte queda en `e2e/playwright-report/index.html`.
- Estrategia, herramientas y cómo correr un solo test: [docs/TESTING.md](docs/TESTING.md).

## Cómo se trabaja en el proyecto

El repo está preparado para desarrollo asistido por agentes de IA: [AGENTS.md](AGENTS.md) es el punto de entrada para cualquier agente, y el flujo de ramas, commits y PRs está en [CONTRIBUTING.md](CONTRIBUTING.md). El tablero de tareas vive en [docs/BACKLOG.md](docs/BACKLOG.md).

Para retomar con Claude Code: `/estado` dice en qué quedó y qué sigue; `/tarea` hace la próxima tarea y deja el PR listo para mergear.

## Diseño y enlaces

- No hay una demo publicada: se prueba en local. Para publicarla: [docs/DEPLOY.md](docs/DEPLOY.md).
- [Diseño en Figma](https://www.figma.com/design/JqCxyf2Hfotlruh2glaqN6/Hackaton-Justina?node-id=25-19&t=abhMHMih64wc2uEW-1) · [Diagrama entidad-relación (PDF)](https://drive.google.com/file/d/1EWk72gLBysvzqzxzEhsiv4TPakScYo5L/view?usp=sharing) · [Video](https://youtu.be/RtNjyRXNGm8)

<p align="center">
  <img src="client/src/Assets/Landing/screens/doctor-agenda.webp" alt="Agenda del doctor en la computadora" width="560">
  <img src="client/src/Assets/Landing/screens/patient-appointments.webp" alt="Turnos del paciente en el celular" width="162">
</p>

## Equipo

| Rol | Persona |
|---|---|
| Team Leader | [Diego Gonzalez](https://www.linkedin.com/in/diego-gonzalez-7937aa16/) |
| QA Tester | [Yosmarli Parica](https://www.linkedin.com/in/yosmarli-parica-1156461a2/) |
| Diseño UX/UI | [Cynthia Olocco](https://www.linkedin.com/in/cynthia-olocco-141081295/) · [Lisandro Argüello](https://www.linkedin.com/in/lisandroarguello/) |
| Frontend | [Facundo Bacigalupo](https://www.linkedin.com/in/facundomarcobacigalupo/) · [Camilo Martinez](https://www.linkedin.com/in/camilomartinez01/) |
| Backend | [Valerie Ramos](https://www.linkedin.com/in/valeriedramosg/) · [Matias Acevedo](https://www.linkedin.com/in/matias-nicolas-acevedo/) |

Gracias a [No Country](https://www.nocountry.tech/) por la simulación laboral.

## Licencia

Todavía sin licencia definida (decisión pendiente, ver [docs/STATUS.md](docs/STATUS.md)). Mantenido por [Matias Acevedo](https://github.com/MatiasNicolasAcevedo).
