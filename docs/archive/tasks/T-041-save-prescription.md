# T-041 · Save the prescription written by the doctor
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/t-041-save-prescription-179803252219607` (la asignada por la nube ya se usó en T-040) · Depende de: T-036, T-040 · Spec/ADR: [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
«Agregar receta» pedía los datos, mostraba «Receta agregada» y no guardaba nada.

## Objetivo
La receta queda en un tratamiento del paciente atendido, y el aviso aparece solo si la API lo confirmó.

## Alcance
- Incluye: elegir el medicamento de la lista de la API · elegir un tratamiento activo del paciente o crear uno · validar con los mismos límites que la API · reintentar sin duplicar · E2E.
- **No incluye:** editar o dar de baja recetas · las pantallas «Medicación» y «Tratamiento», que muestran datos inventados (backlog) · cambios en el back.

## Leer antes
- `client/src/Components/Doctor/Recipe/`, `client/src/services/prescriptionServices.js`
- `server/.../controllers/TreatmentController.java` y `MedicalPrescriptionController.java`

## Tests
- `Recipe.test.jsx`, `consultationSummary.test.jsx`, `e2e/tests/doctor-consultation.spec.js`.

## Criterios de aceptación
- [x] Al firmar, la receta queda en la API dentro del tratamiento elegido, o de uno nuevo.
- [x] Si algo falla, lo dice, no avisa éxito y se puede reintentar sin crear nada dos veces.
- [x] Solo se ofrecen medicamentos y tratamientos activos.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- En la API una receta no tiene paciente: se une a él a través de un tratamiento. Por eso la pantalla pide el tratamiento, y permite crear uno para los pacientes que no tienen.
- Son dos o tres pedidos (receta, tratamiento si es nuevo, y unirlos). `savePrescription` recuerda lo ya creado (en `sessionStorage`, por pantalla firmada) y el reintento sigue desde ahí, también después de recargar o de ir atrás y adelante. Lo único que no evita es que se pierda la respuesta de un pedido que sí se hizo (backlog). Si se abandona a mitad, puede quedar una receta sin tratamiento, que ninguna pantalla muestra.
- La API no tiene un campo para la duración: va al principio de las indicaciones, que admiten 255 caracteres en total.
- El medicamento se elige de una lista porque la API pide uno que exista. Solo un admin puede sumar otros.
- Al elegir un tratamiento se ven sus recetas activas, para no repetir una.

## Resultado
- PR: [#41](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/41) · Qué cambió: la receta se guarda de verdad · Tests: 14 más en el front y 1 E2E · Pendientes: ver «No incluye»
