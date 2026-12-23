# server/AGENTS.md

Solo lo específico del back. Lo general está en [../AGENTS.md](../AGENTS.md).

- Paquete raíz `io.justina.server`: `config/` (security, jwt, cors, swagger, mail) · `controllers/` · `services/` (+ `impl/`) · `repositories/` · `entities/` · `dtos/{request,response}` · `enumerations/` · `exceptions/` + `handler/GlobalExceptionHandler` · `data/` (seed) · `helpers/` (Cloudinary, imágenes) · `util/`.
- Configuración: `src/main/resources/application.properties`; todos los valores sensibles vienen de variables (`${DB_URL}`, `${SECRET}`, …) definidas en `server/.env` (ver `server/.env.example`, `docs/SETUP.md`).
- Correr: desde `server/`, `./mvnw spring-boot:run` con la DB levantada (lee `server/.env`; la ruta es relativa a la carpeta desde donde arrancás).
- Tests: `./mvnw -q test` · uno solo: `./mvnw -q test -Dtest='NombreTest#metodo'` · gate: `../scripts/verify.sh --server`.
- Tests de integración (`*IT`): anotá la clase con `@IntegrationTest` (app completa + seed + PostgreSQL en contenedor + MockMvc) y copiá el estilo de `HealthCheckIT`. Necesitan Docker corriendo; no usan `server/.env` ni la DB del compose. `EmailService` está simulado: inyectalo para ver qué se envió (`InitialPasswordIT`).
- Cobertura: `./mvnw verify` la mide (`target/site/jacoco/index.html`) y falla si baja de `jacoco.line.minimum` (`pom.xml`). Ese número solo sube.
- Seguridad: endpoints públicos en `config/security/SecurityConfig.java` (`publicEndpoints()`); el resto requiere `Authorization: Bearer <jwt>`. El usuario autenticado tiene la autoridad `ROLE_<rol>`, y `@PreAuthorize` está habilitado. Cada controller lleva `@PreAuthorize(ADMIN)` en la clase y cada método que abre el acceso declara su regla (`config/security/AccessRules`; "solo lo propio" = `@userAccess.isPatient(#patientId, authentication)` y similares). **Un endpoint nuevo necesita** su regla, su fila en `docs/specs/authorization.md` y su caso en `AuthorizationMatrixIT`.
- Logs: nivel INFO en todos los entornos; no subas a DEBUG `org.springframework.web` ni `security` en `application.properties` (escriben contraseñas y datos de pacientes). En un DTO con un secreto, `@ToString.Exclude`. Lo cuida `SensitiveDataLoggingIT`.
- Seed: `data/MasterDataLoader.java` orquesta los `DataLoader*`; la contraseña de los usuarios de ejemplo sale de `SEED_DEFAULT_PASSWORD`; nunca escribas una en el código.
- Archivos grandes: `services/impl/PatientServiceImpl.java` (346 líneas), `DoctorServiceImpl.java` (276), `controllers/PatientController.java` (230): leé por rangos.
- Swagger UI: http://localhost:8080/swagger-ui/index.html · OpenAPI: `/v3/api-docs` (contrato de la API).
