# T-045 · Correct, remove and restore a study added by mistake
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-045-correct-studies-17980403281720` (desde la nube) · Depende de: T-044 · Spec/ADR: [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
Un estudio con un dato mal escrito, o cargado en la ficha de otro paciente, no se podía corregir ni quitar.

## Objetivo
El doctor corrige los datos de un estudio, o lo quita de la ficha sin perderlo.

## Alcance
- Incluye: corregir nombre, fecha y tipo · quitar, ver los quitados (con quién y cuándo) y restaurar · permisos, tests y E2E.
- **No incluye:** cambiar el archivo de un estudio · pasarlo a otro paciente (se quita y se carga en la ficha correcta) · borrado definitivo · historial de correcciones (backlog) · fecha en los turnos (decisión 11 del dueño).

## Leer antes
- `client/src/Components/Doctor/PatientRecord/PatientStudy/`, `server/.../services/impl/PatientFileServiceImpl.java`

## Tests
- `PatientFilesIT`, `AuthorizationMatrixIT`, `PatientStudy.test.jsx`, `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [x] El doctor corrige nombre, fecha y tipo, con las mismas validaciones que al cargar; el archivo no cambia.
- [x] Un estudio quitado deja de verse y de descargarse, también para el paciente, pero no se borra.
- [x] Doctores y admins ven los quitados, con quién y cuándo, y los restauran. El paciente no.
- [x] Con el id de otro paciente no se puede cambiar ningún estudio (404).
- [x] Si un cambio falla, la pantalla lo dice y nada cambia.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- Quitar es reversible porque son datos clínicos: `removedAt` y `removedBy`. Por eso la pantalla no pide confirmación: avisa cómo restaurarlo.
- `removedBy` guarda el nombre, no el usuario, para que siga ahí si se borra esa cuenta.
- Un estudio quitado no lo descarga nadie, porque puede ser de otra persona: para verlo hay que restaurarlo.
- Los cambios son consultas `UPDATE` con el estado esperado en el `WHERE`: no traen el contenido, y si dos personas quitan el mismo estudio, la segunda recibe 404.
- La pantalla hace un cambio por vez: mientras uno está en curso no se puede guardar, abrir ni cerrar otra cosa, porque eso ocultaba su error (lo encontró la revisión).
- `StudyDetailsDTO` reúne los datos y validaciones que comparten cargar y corregir.

## Resultado
- PR: [#45](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/45) · Qué cambió: un estudio se puede corregir, quitar y restaurar · Tests: 23 más en el back, 16 en el front, y el E2E de estudios ampliado · Pendientes: historial de cambios de la ficha (backlog)
