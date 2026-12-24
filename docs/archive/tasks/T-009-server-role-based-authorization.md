# T-009 · Enforce role-based authorization on all endpoints
- Estado: Hecha · Prioridad: P0 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-009-role-based-authorization` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-008, T-015, T-024 (que resuelve las filas de `users`) · Spec/ADR: [docs/specs/authorization.md](../../specs/authorization.md)
- Revisa: 🧠 modelo de frontera (sesión nueva, o sub-agente si el dueño lo pide) + 👤 dueño

## Por qué
🔴 El back solo exige "autenticado": un PACIENTE obtiene 200 en `GET /v1/api/users/getAllUsers` y `GET /v1/api/patients/getAllPatients` (probado con curl, auditoría §4.6). Datos médicos y personales expuestos a cualquier usuario.

## Objetivo
Cada endpoint aplica la matriz de permisos confirmada por el dueño, cubierta por tests.

## Matriz propuesta (aprobada el 2026-12-22; la versión final está en [docs/specs/authorization.md](../../specs/authorization.md))
| Recurso | ADMIN | DOCTOR | PATIENT |
|---|---|---|---|
| users (listar, editar otros, borrar) | ✅ | ❌ | ❌ |
| users/{id} propio (ver, editar email/password) | ✅ | ✅ solo propio | ✅ solo propio |
| doctors (listar, ver) | ✅ | ✅ | ✅ |
| doctors (crear, editar, desactivar) | ✅ | editar solo propio | ❌ |
| patients (listar todos) | ✅ | ✅ | ❌ |
| patients/{id} (ver, archivos, historia) | ✅ | ✅ | ✅ solo propio |
| patients (crear, desactivar) | ✅ | ❌ | ❌ |
| patients (historia clínica, patologías) | ✅ | ✅ | ❌ |
| appointments (crear) | ✅ | ✅ | ✅ solo para sí |
| appointments (ver por doctor/paciente) | ✅ | ✅ propios | ✅ propios |
| treatments, medical-prescriptions (crear/editar) | ✅ | ✅ | ❌ (solo ver propios) |
| medications, laboratories, financiers, institutions (ver) | ✅ | ✅ | ✅ |
| idem (crear/editar/desactivar), roles | ✅ | ❌ | ❌ |

## Alcance
- Incluye: `@EnableMethodSecurity` + `@PreAuthorize` por endpoint (o reglas en `SecurityConfig`), chequeo de "solo propio" en servicios; 401 sin token y 403 con rol incorrecto.
- **No incluye:** cambios de rutas o de contratos, roles sin pantallas (LABORATORY, FINANCIER, …: quedan sin acceso salvo decisión).

## Leer antes
- Matriz confirmada · `SecurityConfig.java` · `controllers/PatientController.java` (por rangos) · tests de T-008 y T-015

## Archivos previstos
- modificar: `SecurityConfig.java`, los 13 controllers (anotaciones), servicios con "solo propio" · crear: `server/src/test/java/io/justina/server/auth/AuthorizationMatrixIT.java` (test parametrizado por fila)
- Si crece > ~400 líneas: partir por recurso (T-009a usuarios/pacientes, T-009b resto).

## Tests
- `AuthorizationMatrixIT`: una fila por (endpoint, rol) con el status esperado; incluye "paciente lee otro paciente → 403".

## Criterios de aceptación
- [x] Con token de PATIENT: `GET /v1/api/users/getAllUsers` → 403; `GET /v1/api/patients/getPatientById/<otro>` → 403.
- [x] Sin token cualquier endpoint protegido → 401.
- [x] `AuthorizationMatrixIT` cubre todas las filas de la matriz; `verify.sh` verde; cobertura no baja.
- [x] El front sigue funcionando para los 3 roles (login y home de cada uno; E2E de T-010 si ya existe).
- [x] Matriz final copiada a `docs/specs/authorization.md` y enlazada desde ARCHITECTURE.md.

## Notas de implementación
- Los casos que la matriz no definía se resolvieron con la opción más restrictiva que no rompe pantallas; están en la spec, junto con lo que se oculta de los doctores vistos por otros.
- `AuthorizationMatrixIT` corre cada endpoint con los 3 roles y sin token. Uno de sus casos falla si aparece un endpoint sin regla.
- Sin permiso para `DispatcherType.ERROR`, todos los errores que pasan por `/error` responderían 401.
- Pantallas probadas a mano con los 3 roles contra el back local; el E2E llega con T-010.

## Resultado
- PR: [#22](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/22) · Qué cambió: permisos por rol en los 71 endpoints y 401 sin sesión · Tests agregados: `AuthorizationMatrixIT` (298 casos) · Pendientes → 1 línea en el backlog (turnos cancelados)
