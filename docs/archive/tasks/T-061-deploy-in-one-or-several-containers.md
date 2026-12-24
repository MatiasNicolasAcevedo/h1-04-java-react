# T-061 · Deploy in one container or in several, and keep the data
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-2iu6eg` (asignada por la nube) · Depende de: T-060 · Spec/ADR: [DEPLOY](../../DEPLOY.md)
- Revisa: 🧠 sub-agente

## Por qué
El dueño va a desplegar por su cuenta, en un solo Docker o en varios. El `server/Dockerfile` usaba una imagen de Java abandonada, el front no tenía imagen de producción, y cada reinicio del back borraba los datos. En local, la contraseña de una cuenta nueva no le llegaba a nadie.

## Alcance
- Un `Dockerfile` en la raíz con tres resultados: `all` (todo en un contenedor), `server` y `web`. `deploy/` tiene el compose, nginx y el arranque.
- La página y la API responden en una sola dirección: no hay que recompilar ni configurar CORS por dominio.
- `DB_DDL_AUTO=update` conserva los datos; los de ejemplo se cargan solo con la base vacía. Las sesiones sobreviven al reinicio.
- En local, Mailpit recibe los emails (http://localhost:8025). El correo y Cloudinary dejan de ser obligatorios para arrancar.
- Sale lo del deploy viejo: `server/Dockerfile`, `Dockerfile.dev` y `client/firebase.json`.
- **No incluye:** Flyway (backlog) · publicar la app.

## Criterios de aceptación
- [x] `./scripts/docker-smoke.sh` pasa: en las dos formas, una cuenta borrada sigue borrada y la sesión sigue abierta después de reiniciar.
- [x] `verify.sh` y `e2e.sh` pasan.
- [x] Una cuenta creada por el admin recibe su contraseña en el buzón local y entra con ella.

## Notas de implementación
- Cada cargador de datos corría dos veces, solo y desde `MasterDataLoader`. Ahora corren una vez, en una transacción.
- En la nube las imágenes se construyeron con el proxy y el certificado del entorno agregados fuera del repo. El job `docker` del CI las construye tal cual están.
- Sin verificar: una publicación real con HTTPS y el envío por Gmail.

## Resultado
- PR: [PR #62](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/62) · Tests: `MasterDataLoaderIT`, `JwtServiceTest` y el job `docker` del CI
