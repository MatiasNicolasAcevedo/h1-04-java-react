# Desplegar Justina.io

Hay dos formas. Las dos construyen todo desde este repo, publican **una sola dirección** (la página y la API juntas, sin configurar CORS) y **conservan los datos** al reiniciar. Solo necesitan Git y Docker.

| | Un solo Docker | Varios contenedores |
|---|---|---|
| Qué corre | base de datos, back y front en un contenedor | uno para cada uno: `db`, `server` y `web` |
| Conviene para | una demo, o un servicio que acepta una sola imagen | un servidor propio: se actualiza y se revisa cada parte |
| Archivos | `Dockerfile` (última etapa) y `deploy/all-in-one.sh` | `deploy/docker-compose.yml` |
| Memoria | 1 GB alcanza para una demo | 1 GB alcanza para una demo |

Si la construcción se corta en `./mvnw … did not complete successfully`, suele ser un corte o un límite de descargas de Maven Central: repetí el mismo comando y sigue desde donde quedó.

Para programar o probar en tu compu, usá el [README](../README.md#levantar-el-proyecto-en-local).

## Opción 1 · Un solo Docker

Desde la raíz del repo:

```bash
docker build -t justina .
```

Cambiá la contraseña por una propia. Es la de todos los usuarios de ejemplo; lleva 8 caracteres o más, con una mayúscula, un número y uno de `@$!%*?&`:

```bash
docker run -d --name justina --restart unless-stopped -p 8080:8080 -v justina-data:/data -e SEED_DEFAULT_PASSWORD='TuClave2026@' justina
```

**Resultado esperado:** al minuto, `docker ps` lo muestra `(healthy)`. Abrí http://localhost:8080 y entrá con `admin1@admin.com`, `doctor1@doctor.com` o `juan@patient.com` y esa contraseña.

- Los datos y la clave de las sesiones quedan en el volumen `justina-data`. **Sin `-v`, se pierden con el contenedor.**
- Si el servicio define el puerto en `PORT`, el contenedor lo usa solo.
- Con una base propia (por ejemplo, si el servicio no ofrece volúmenes): agregá `-e DB_URL=jdbc:postgresql://<host>:5432/<base> -e DB_USER=… -e DB_PASSWORD=… -e SECRET="$(openssl rand -base64 48)"`. Entonces no arranca la que trae.

## Opción 2 · Varios contenedores

Desde la raíz del repo:

```bash
cp deploy/.env.example deploy/.env
```

Completá en `deploy/.env` los tres valores vacíos del principio: `SEED_DEFAULT_PASSWORD`, `SECRET` y `DB_PASSWORD`. Después:

```bash
docker compose -f deploy/docker-compose.yml up -d --build
```

**Resultado esperado:** `docker compose -f deploy/docker-compose.yml ps` muestra `db`, `server` y `web`. La app queda en http://localhost:8080 (el puerto se cambia con `WEB_PORT`). Solo `web` se ve desde afuera.

## Publicarla en internet

1. Poné delante un proxy con **HTTPS** (Caddy, Traefik, Nginx Proxy Manager, Cloudflare Tunnel o el del servicio) que apunte al puerto 8080. Sin HTTPS las contraseñas viajan sin cifrar, y el navegador no permite instalar la app ni usar el micrófono para dictar.
2. Definí `CLIENT_URL=https://tu-dominio`: es el enlace que llevan los emails.
3. Usá una `SEED_DEFAULT_PASSWORD` que nadie conozca, salvo que quieras una demo abierta.
4. Para que cada cuenta nueva reciba su contraseña, configurá el email. Con Gmail: `MAIL_USER` y `MAIL_PASSWORD`, que es una [contraseña de aplicación](https://support.google.com/accounts/answer/185833). Sin email, las cuentas nuevas se crean pero nadie recibe la contraseña.
5. Para dictar las notas con Groq (opcional), definí `GROQ_API_KEY` y necesitás el HTTPS del paso 1. Qué audio sale y cómo crear la clave: [SETUP](SETUP.md#dictado-por-voz-opcional).

Es un proyecto de portfolio: antes de cargar datos de pacientes reales hacen falta, por lo menos, una auditoría de seguridad y copias de respaldo automáticas.

Las demás variables están explicadas en [SETUP](SETUP.md#variables-de-entorno). En la opción 1 se pasan con `-e`.

**Demo con botones para entrar:** agregá `--build-arg VITE_DEMO_PASSWORD='<la misma de SEED_DEFAULT_PASSWORD>'` al `docker build`. Cualquiera puede leer esa contraseña en la página.

## Mantenerla

| Para | Un solo Docker | Varios contenedores |
|---|---|---|
| Ver los logs | `docker logs -f justina` | `docker compose -f deploy/docker-compose.yml logs -f server` |
| Actualizar | `git pull`, `docker build …`, `docker stop justina`, `docker rm justina` y el mismo `docker run …` | `git pull` y el mismo `up -d --build` |
| Respaldar | `docker exec justina runuser -u postgres -- pg_dump -h localhost -p 5432 -U justina postgres > respaldo.sql` | `docker compose -f deploy/docker-compose.yml exec -T db pg_dump -U justina justina > respaldo.sql` |
| Volver a los datos de ejemplo (**borra todo**) | `docker rm -f justina` y `docker volume rm justina-data` | `docker compose -f deploy/docker-compose.yml down -v` |

- Los datos de ejemplo se cargan solo la primera vez, con turnos alrededor de ese día. En una demo vieja los turnos quedan en el pasado: volvé a los datos de ejemplo.
- Restaurar un respaldo **reemplaza todos los datos**. El `grep` comprueba que el archivo esté completo: si falta el final o hay un error, la base queda como estaba. Con uno solo:

  ```bash
  grep -q 'PostgreSQL database dump complete' respaldo.sql && docker exec -i justina runuser -u postgres -- psql -q -v ON_ERROR_STOP=1 --single-transaction -h localhost -p 5432 -U justina postgres -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;' -f - < respaldo.sql
  docker restart justina
  ```

  Con varios contenedores:

  ```bash
  docker compose -f deploy/docker-compose.yml stop server
  grep -q 'PostgreSQL database dump complete' respaldo.sql && docker compose -f deploy/docker-compose.yml exec -T db psql -q -v ON_ERROR_STOP=1 --single-transaction -U justina justina -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;' -f - < respaldo.sql
  docker compose -f deploy/docker-compose.yml up -d
  ```
- Cambiar `SEED_DEFAULT_PASSWORD` o `DB_PASSWORD` después del primer arranque no cambia las contraseñas que ya existen. Con varios contenedores, el back se queda sin acceso a la base si cambiás `DB_PASSWORD`: dejá la original.
- Si la página responde «502» después de reiniciar solo el back, reiniciá también `web`.
- La estructura de la base se actualiza sola al arrancar (`DB_DDL_AUTO=update`): agrega tablas y columnas, pero no cambia ni borra las que hay. Hacé un respaldo antes de actualizar.

`./scripts/docker-smoke.sh` comprueba las dos opciones de punta a punta, incluido que los datos y las sesiones sobrevivan a un reinicio. Corre también en cada PR.
