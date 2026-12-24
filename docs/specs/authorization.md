# Permisos por rol

Matriz aprobada por el dueño el 2026-12-22 e implementada en [T-009](../archive/tasks/T-009-server-role-based-authorization.md). La prueba `server/src/test/java/io/justina/server/auth/AuthorizationMatrixIT.java`, endpoint por endpoint y rol por rol.

## Matriz
"Propio" = el recurso es de quien hace el pedido.

| Recurso | ADMIN | DOCTOR | PATIENT |
|---|---|---|---|
| users: listar, borrar, desactivar | ✅ | ❌ | ❌ |
| users/{id}: ver, editar | ✅ | propio | propio |
| doctors: listar, ver | ✅ | ✅ (1) | ✅ (1) |
| doctors: editar | ✅ | propio | ❌ |
| doctors: crear, desactivar | ✅ | ❌ | ❌ |
| patients: listar | ✅ | ✅ (3) | ❌ |
| patients/{id}: ver ficha, historia y archivos | ✅ | ✅ (3) | propio |
| patients: subir, corregir, quitar y restaurar archivos (2) (4), editar historia y patologías | ✅ | ✅ | ❌ |
| patients: crear, editar datos (2), desactivar | ✅ | ❌ | ❌ |
| appointments: crear | ✅ | ✅ | solo para sí |
| appointments: listar todos | ✅ | ❌ | ❌ |
| appointments/{id}: ver, cancelar (2) | ✅ | propios | propios |
| appointments/{id}: modificar (2), marcar como atendido (5) | ✅ | propios | ❌ |
| appointments de un doctor | ✅ | propios | ❌ |
| appointments de un paciente | ✅ | ✅, solo los que tiene con él (3) | propios |
| treatments, medical-prescriptions: listar, crear, editar, desactivar | ✅ | ✅ | ❌ |
| treatments/{id}, medical-prescriptions/{id}: ver | ✅ | ✅ | propios |
| medications, laboratories, financiers, institutions: ver | ✅ | ✅ | ✅ |
| idem: crear, editar, desactivar | ✅ | ❌ | ❌ |
| dictation: ver si está encendido, dictar (6) | ❌ | ✅ | ❌ |
| roles, images (2), admin-register | ✅ | ❌ | ❌ |

Los roles sin pantallas (`LABORATORY`, `FINANCIER`, `PHARMACY`, `PARENT_GUARDIAN`, `HEALTH_CENTER`) no acceden a nada.

## Casos que la propuesta no definía
Se tomó la opción más restrictiva que no rompe ninguna pantalla actual. El dueño puede cambiarlas.

1. **Doctores vistos por otros:** pedir turno necesita los horarios ocupados, así que se ven la fecha, la hora y el estado, pero no el paciente, el motivo ni el tipo de turno. Tampoco el email, teléfono, documento, domicilio ni nacimiento del doctor. Esos campos van en `null`; un admin y el propio doctor los ven.
2. **Acciones sin fila en la propuesta:** modificar o cancelar un turno, editar los datos generales de un paciente, subir archivos a su ficha y subir imágenes.
3. **Turnos de un paciente pedidos por un doctor:** responde 200 con los propios en lugar de 403 (lo pedía «Pre-Consulta»; desde T-028 ninguna pantalla lo usa). En la ficha del paciente, un doctor ve completos los turnos que tiene con él; de los turnos con otros doctores, solo fecha, hora y estado, que hacen falta para agendar. Lo eligió Claude el 2026-12-23 (T-054), porque la matriz no lo define; antes también veía el tipo y el motivo.
4. **Estudios quitados:** quitar un archivo no lo borra: deja de verse y de descargarse, también para el paciente, porque puede ser de otra persona. Solo doctores y admins ven la lista de quitados, con quién y cuándo, y pueden restaurarlos.
5. **Turno atendido:** lo marca el doctor del turno o un admin, desde el día del turno en adelante. Después no se puede cancelar ni mover (409).
6. **Dictado:** solo los doctores escriben notas de una consulta, y cada dictado se envía a un servicio externo con costo. Lo eligió Claude el 2026-12-24 (T-080).

## Respuestas
- Sin token, con uno inválido o vencido, o con el de un usuario desactivado: 401. El login de un usuario desactivado responde igual que una clave incorrecta.
- Con token y sin permiso: 403, exista o no el recurso.

## Cómo se implementa
- `SecurityConfig` solo deja pasar a los 3 roles. Cada controller lleva `@PreAuthorize(ADMIN)` en la clase y cada método que abre el acceso declara su regla: **un endpoint nuevo queda solo para ADMIN hasta que se diga otra cosa**.
- Reglas en `config/security/AccessRules`, chequeos de "propio" en `config/security/UserAccess`. Ojo: el token lleva el id de **usuario**, no el de doctor o paciente.
- Al agregar un endpoint: su regla, su fila acá y su caso en `AuthorizationMatrixIT`.
