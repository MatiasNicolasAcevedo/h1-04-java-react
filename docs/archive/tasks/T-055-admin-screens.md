# T-055 · Admin screens with the shared menu, real lists and forms that save
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: T-047, T-049 · Spec/ADR: [guía de diseño](../../DESIGN.md), [permisos](../../specs/authorization.md)
- Revisa: 🧠 sub-agente

## Por qué
El admin tenía otro menú y otro estilo. «Pacientes» y «Médicos» mostraban personas inventadas, y agregar un médico, editar, borrar, «Mi Perfil» y enviar el correo de trasplante cruzado decían que lo hicieron sin hacer nada.

## Objetivo
El admin usa la app con el mismo menú y las mismas piezas que los demás, y lo que la pantalla dice que hizo, lo hizo.

## Alcance
- Incluye: `AdminLayout` con una ruta por sección · listas de pacientes y médicos desde la API, con búsqueda · alta de paciente y de médico · «Ajustes» con sus datos · «Trasplante cruzado» con sus documentos · los nombres en español de todas las especialidades.
- **No incluye:** editar y desactivar cuentas (en el backlog: desactivar hoy no se puede deshacer desde la API) · más de una especialidad en el alta · enviar los documentos por correo (falta en la API).

## Leer antes
- `client/src/Components/Admin/`, `client/src/services/adminService.js`

## Tests
- `people.test.jsx` (listas, altas, errores, ajustes y trasplante), `e2e/tests/admin-patient.spec.js` (menú y alta con la API real); `Appointments.test.jsx` pasa sin cambios.

## Criterios de aceptación
- [x] El admin tiene el menú compartido y cada sección su dirección: recargar y «Atrás» funcionan.
- [x] Las listas salen de la API, con sus estados cargando, vacío y error con «Reintentar», y avisan qué cuentas están desactivadas.
- [x] Agregar guarda en la API, con la obra social elegida; si falla, dice por qué y conserva lo escrito.
- [x] Ninguna pantalla del admin dice que hizo algo que no hizo.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- El alta anterior de paciente pedía muchos datos que descartaba (domicilio, patologías, medicación…) y mandaba siempre la misma obra social. Quedan los que la API necesita, más el teléfono.
- La API contesta 201 aunque falle el correo con la contraseña: por eso la pantalla dice que se envía y sugiere confirmar que llegó, sin asegurarlo.
- El número de documento acepta solo 8 números porque la API lo valida así, también para un pasaporte.

## Resultado
- PR: [PR #55](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/55) · Qué cambió: el admin ve y agrega personas de verdad · Tests: 14 más en el front y 1 E2E · Pendientes: editar y desactivar cuentas (backlog)
