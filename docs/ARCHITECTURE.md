# Arquitectura

## Componentes (actual)

```mermaid
flowchart LR
  U[Usuario<br/>navegador] --> C[client<br/>React + Vite SPA<br/>:5173]
  C -- "fetch + Bearer JWT<br/>/v1/api/**" --> S[server<br/>Spring Boot<br/>:8080]
  S -- JPA/Hibernate --> DB[(PostgreSQL 16)]
  S -- SMTP --> M[Gmail, o Mailpit<br/>en local]
  S -- SDK --> CL[Cloudinary<br/>imágenes]
  S -. audio del dictado, solo con clave .-> G[Groq<br/>voz a texto]
  S -. ping cada 14 min, solo si está habilitado .-> S
```

- **client** (`client/`): SPA sin SSR. Rutas por rol en `Router/Routers.jsx`; sesión en `context/DoctorContext.jsx` (`localStorage["authData"]`); HTTP en `services/*.js` (URL base en `services/api.js`, desde `VITE_API_URL`).
- **server** (`server/`): API REST stateless. Capas `controllers → services (impl) → repositories → entities`, DTOs en `dtos/`. Seed al arrancar (`data/`). OpenAPI en `/v3/api-docs`, Swagger UI en `/swagger-ui`.
- **DB**: esquema generado por Hibernate (`DB_DDL_AUTO`: `create-drop` en local, `update` en los despliegues), sin migraciones versionadas.
- **Despliegue**: nginx sirve la página y pasa `/v1/api` al back, todo en una dirección; en uno o en varios contenedores ([DEPLOY](DEPLOY.md)).

## Flujo de una request

```mermaid
sequenceDiagram
  participant B as Browser (client)
  participant F as JwtFilter
  participant SC as SecurityConfig
  participant Ctl as Controller
  participant Svc as Service
  participant R as Repository
  B->>F: GET /v1/api/patients/getPatientById/1<br/>Authorization: Bearer <jwt>
  F->>F: valida firma HS256 y expiración (2 h), carga el usuario por id
  F->>SC: SecurityContext autenticado
  SC->>Ctl: rol permitido + @PreAuthorize (rol y "solo lo propio")
  Ctl->>Svc: DTO validado (@Valid)
  Svc->>R: Spring Data JPA
  R-->>Svc: entidades
  Svc-->>Ctl: ResponseDTO
  Ctl-->>B: 200 {"patient": {...}} / errores {"message": ...}
```

## Autenticación
1. `POST /v1/api/auth/login` (público) con email y contraseña → `LoginServiceImpl` autentica con `AuthenticationManager` (BCrypt) → devuelve `{ data: { token, role, id }, message }`.
2. El front guarda `authData` en `localStorage` y redirige según `role` (`DOCTOR` → `/doctorPatient`, `PATIENT` → `/patient`, `ADMIN` → `/admin`).
3. Cada request lleva `Authorization: Bearer <jwt>`; `JwtFilter` (`config/jwt/JwtFilter.java`) arma el `SecurityContext`. El `subject` del token es el **id del usuario** (`usuario.id`, no el `id` de doctor o paciente que devuelve el login) y nunca el email, que puede cambiar de cuenta; `authentication.getName()` devuelve ese id.
   Un token vencido, mal firmado, con el formato viejo, de un usuario borrado no autentica: 401 en los endpoints protegidos. Con `create-drop` tampoco sirve uno emitido antes del último arranque, porque la base se recrea y puede repetir ids.
4. Públicos: `/v1/api/auth/login`, `/v1/api/render/*`, Swagger (`config/security/SecurityConfig.java`). `POST /v1/api/auth/admin-register` exige rol ADMIN.
5. **Permisos por rol:** `SecurityConfig` solo deja pasar a ADMIN, DOCTOR y PATIENT; cada controller queda para ADMIN salvo que el método abra el acceso con `@PreAuthorize` (`config/security/AccessRules` y `UserAccess`). Matriz completa: [specs/authorization.md](specs/authorization.md). El front repite la restricción en `Router/PrivateRoute.jsx`, solo para la navegación.

## Modelo de datos principal

```mermaid
erDiagram
  USER }o--|| ROLE : tiene
  USER }o--o| INSTITUTION : pertenece
  USER ||--o| DOCUMENT : tiene
  USER ||--o| ADDRESS : vive
  DOCTOR ||--|| USER : es
  PATIENT ||--|| USER : es
  DOCTOR }o--o| FINANCIER : trabaja_con
  PATIENT }o--o| FINANCIER : cubierto_por
  APPOINTMENT }o--|| DOCTOR : con
  APPOINTMENT }o--|| PATIENT : para
  TREATMENT }o--|| PATIENT : de
  PATIENT_FILE }o--|| PATIENT : de
  TREATMENT ||--o{ MEDICAL_PRESCRIPTION : incluye
  MEDICAL_PRESCRIPTION }o--|| MEDICATION : receta
  MEDICATION }o--o| LABORATORY : fabrica
  CROSS_TRANSPLANT ||--|| USER : sobre
```

- Roles seed: `ADMIN`, `DOCTOR`, `PATIENT` (usados por el front) y `LABORATORY`, `FINANCIER`, `PHARMACY`, `PARENT_GUARDIAN`, `HEALTH_CENTER` (sin pantallas) (`data/DataLoaderRole.java`).
- Doctor: especialidades, días y horarios disponibles como `@ElementCollection` de enums (`enumerations/`).
- Turno: fecha, hora (`AvailableHours`) y estado (`AppointmentStatus`: pendiente, atendido o cancelado). Solo uno cancelado libera su horario. Se pide desde la próxima hora hasta un año adelante, según el reloj de `APP_TIME_ZONE` (`config/ClockConfig.java`).
- Paciente: historia clínica y patologías como colecciones de texto; sus estudios (`PatientFile`) guardan el archivo en la base.
- `CrossTransplant`: entidad sin endpoints todavía.
- Diagrama ER original del equipo: [PDF en Drive](https://drive.google.com/file/d/1EWk72gLBysvzqzxzEhsiv4TPakScYo5L/view?usp=sharing).

## Endpoints principales (79 operaciones; lista completa en Swagger)

"Pantalla que lo usa": `grep` de `client/src/services/*.js` y de sus llamadas en `client/src/Components` (2026-10-10). Rutas relativas a `client/src/Components/`; "vía contexto" = la llamada está en `context/DoctorContext.jsx`.

| Recurso | Base | Operaciones | Pantalla que lo usa |
|---|---|---|---|
| Auth | `/v1/api/auth` | `POST /login`, `POST /admin-register` | login → `Login/Login.jsx` (vía contexto) · admin-register → ninguna |
| Usuarios | `/v1/api/users` | getAll, getById, update, updateEmail/Password/Document, addDocumentImages, deactivate, delete | getUserById → `Admin/AdminSettings.jsx` · resto → ninguna |
| Doctores | `/v1/api/doctors` | create, getAllDoctors, getDoctorById, updateDoctor, deactivateDoctor | create → `Admin/DoctorForm.jsx` · getAllDoctors → `Admin/Doctors.jsx`, `Patient/Turn/NewTurn/NewTurn.jsx` (vía contexto) · getDoctorById → `Doctor/DoctorConfiguration/`, `Doctor/Calendar/` (vía contexto) · resto → ninguna |
| Pacientes | `/v1/api/patients` | create, getAll/ById, update, add/updateMedicalHistory, add/updatePathology, uploadFile, getPatientFiles, downloadFile, update/remove/restoreFile, getRemovedFiles, deactivate | create → `Admin/PatientForm.jsx` · getAllPatients → `Admin/Patients.jsx` · getPatientById → `Patient/HomePatient/`, `Patient/ProfileConfiguration/`, `Patient/Treatment/`, `Doctor/PreviousConsultation/`, `Doctor/PatientRecord/`, `Doctor/Calendar/`, `Doctor/Recipe/` (vía contexto) · addMedicalHistory → `Doctor/QueryCompletion/` · los de archivos (`…File`, `…Files`) → `Doctor/PatientRecord/PatientStudy/` · getPatientFiles y downloadFile, también → `Patient/Treatment/MyStudies.jsx` · resto → ninguna |
| Turnos | `/v1/api/appointments` | createAppointment, getAll, getById, getByDoctorId, getByPatientId, update, attend, deactivate | create → `Patient/Turn/NewTurn/`, `Doctor/Calendar/` · getByPatientId → `Patient/Turn/Turn.jsx`, `Patient/Turn/TurnCalendar/`, `Patient/Turn/NewTurn/` · getAll → `Admin/Appointments.jsx` · getByDoctorId → `Doctor/PatientList/`, `Doctor/Patients/` · deactivate → `Patient/Turn/Turn.jsx` · update → `Doctor/PreviousConsultation/` · attend → `Doctor/QueryCompletion/` |
| Tratamientos | `/v1/api/treatments` | addTreatmentToPatient, addMedicalPrescription, getAll/ById, update, deactivate | addTreatmentToPatient y addMedicalPrescription → `Doctor/Recipe/` · resto → ninguna (los tratamientos de un paciente vienen en getPatientById) |
| Recetas | `/v1/api/medical-prescriptions` | CRUD + deactivate | create → `Doctor/Recipe/` |
| Catálogos | `/v1/api/{medications,laboratories,financiers,institutions,roles}` | CRUD + deactivate | getAllMedications → `Doctor/Recipe/` · getAllFinanciers → `Admin/PersonForm.jsx` · resto → ninguna |
| Imágenes | `/v1/api/images/upload` | subida a Cloudinary | ninguna |
| Dictado | `/v1/api/dictation` | getStatus, transcribe (reenvía el audio a Groq; apagado sin `GROQ_API_KEY`) | `Doctor/Consultation/` |
| Health | `/v1/api/render/health` | público, texto plano | ninguna (lo usa `ServerWakeUpScheduler`, si está habilitado) |

Errores (`handler/GlobalExceptionHandler`): `{status, error, message}`, siempre en JSON. Un body inválido da 400 y suma `errors: [{field, message}]`; una ruta inexistente, 404; lo inesperado, 500 sin detalles, que quedan en el log. Nunca se repite lo que mandó la persona. Los controllers que atrapan sus excepciones responden solo `{message}`.

Convención: rutas con verbo (`/getAllDoctors`), respuestas `Map` con `message` + dato.

## Arquitectura objetivo (resumen; decisiones en ADRs)
- PostgreSQL como única base, con **Flyway** para el esquema y seed solo en perfil `dev`/`demo` ([ADR 0001](adr/0001-postgresql-as-only-database.md)).
- Tests de integración con **Testcontainers** ([ADR 0002](adr/0002-testcontainers-postgresql-for-tests.md)).
- Errores con `ProblemDetail`.
