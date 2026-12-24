# T-044 · Let the doctor add studies to the record of a patient
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-612g0n` (asignada por la nube) · Depende de: T-043 · Spec/ADR: [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
«Estudios» salía siempre vacío: ninguna pantalla subía archivos, y la API guardaba solo el contenido, sin nombre, fecha ni tipo, y aceptaba cualquier archivo.

## Objetivo
El doctor carga un estudio desde la ficha del paciente, y después lo encuentra por su nombre, fecha y tipo.

## Alcance
- Incluye: formulario en «Estudios» · nombre, fecha y tipo en la API · aceptar solo PDF, PNG y JPG de hasta 10 MB · listar sin los contenidos y descargar de a uno · tests y E2E.
- **No incluye:** borrar o corregir un estudio · quién lo cargó · que el paciente los vea en su pantalla · `CrossTransplant.files` · fecha en los turnos (decisión 11 del dueño).

## Leer antes
- `client/src/Components/Doctor/PatientRecord/`, `server/.../controllers/PatientController.java`

## Tests
- `PatientFilesIT`, `AuthorizationMatrixIT`, `UserAdministrationIT`, `PatientStudy.test.jsx`, `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [x] El doctor carga un archivo con nombre, fecha y tipo, y lo ve en la lista, del más nuevo al más viejo.
- [x] La API rechaza lo que no sea PDF, PNG o JPG por su contenido (415), lo que pase de 10 MB (413) y los datos inválidos (400).
- [x] El paciente puede leer solo sus archivos; subir es solo para doctores y admins.
- [x] Si la carga falla, la pantalla lo dice y conserva lo escrito.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- `PatientFile` es una entidad propia y reemplaza a la lista de bytes de `Patient`. `Patient` no la referencia, para que leer un paciente nunca traiga los contenidos; al borrarlo, la base borra sus archivos (`ON DELETE CASCADE`). No hubo que migrar datos: no hay nada desplegado y la base se recrea en cada arranque.
- **Cambio en la API:** `getPatientFiles` devuelve `{id, name, date, type, fileType}` en lugar de los contenidos en base64; el contenido se baja con el nuevo `downloadFile/{patientId}/{fileId}`, que busca por los dos ids para que nadie llegue al archivo de otro paciente. `uploadFile` exige nombre, fecha y tipo. Solo los usaba «Estudios».
- El tipo de archivo sale de los primeros bytes, no de lo que dice quien lo envía. Eso no garantiza que sea inofensivo: por eso siempre se descarga y nunca se abre dentro de la app.
- El límite de Spring era 1 MB por archivo; el nuevo, 10 MB, vale también para las imágenes (`images/upload`, `addDocumentImages`).
- Si un campo de formulario no se puede convertir (una fecha mal escrita), el error 400 ya no repite lo que mandó la persona (`GlobalExceptionHandler`).
- Si el pedido queda sin respuesta, el estudio puede haberse guardado: la pantalla pide comprobarlo antes de reintentar.
- `FieldError` y `SelectComponent` salieron de `Recipe.jsx` para usarlos en las dos pantallas.

## Resultado
- PR: [#44](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/44) · Qué cambió: el doctor carga y descarga estudios · Tests: 26 más en el back, 13 en el front y 1 E2E · Pendientes: borrar o corregir un estudio cargado por error (backlog)
