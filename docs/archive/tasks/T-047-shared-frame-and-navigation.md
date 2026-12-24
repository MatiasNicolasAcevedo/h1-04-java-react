# T-047 · One frame and navigation for patients and doctors
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: — · Spec/ADR: [guía de diseño](../../DESIGN.md)
- Revisa: 🧠 sub-agente

## Por qué
El dueño pidió que la app quede «linda y consistente, fácil de usar» (2026-12-23). Paciente y doctor tenían cada uno su menú, su encabezado y sus azules; ninguno marcaba en qué sección se estaba; y entre 500 y 800 px el menú lateral tapaba el contenido.

## Objetivo
Paciente y doctor comparten marco, navegación, encabezado y colores, y se ven bien en celular, tableta y escritorio.

## Alcance
- Incluye: `AppLayout` y los layouts de los dos roles · `PageHeader` · colores en Tailwind · `docs/DESIGN.md` · borrar los menús, estilos e imágenes que reemplaza.
- **No incluye:** el contenido de cada pantalla (tareas siguientes) · turnos (T-046) · administración · landing.

## Leer antes
- `client/src/Router/Routers.jsx`, `client/src/Components/Layout/`

## Tests
- `client/src/Components/Layout/layouts.test.jsx`, `consultationSummary.test.jsx` (el botón ahora se llama «Volver»).

## Criterios de aceptación
- [x] Las mismas secciones, en el mismo orden, en celular y escritorio, con la actual marcada.
- [x] En 768 px el menú no tapa el contenido, y ninguna pantalla se sale en 375 px.
- [x] «Cerrar sesión» está siempre a la vista.
- [x] «Urgencia» está también en escritorio y no simula una llamada.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- `gray` y `purple` estaban definidos como un solo color y anulaban la escala de Tailwind: `border-gray-300` o `text-gray-600` no existían, y por eso muchos bordes y textos salían negros. Ahora conviven.
- «Urgencia» mostraba «Llamando...» sin llamar a nadie. Ahora ofrece llamar al 107 (emergencias médicas en Argentina) y aclara que Justina no llama ni avisa.
- El azul principal pasó de cinco tonos a uno (`#0077B8`), el más parecido al original que se lee con texto blanco (4,9:1).
- Al cambiar de pantalla se vuelve arriba; al volver atrás se conserva el lugar.

## Resultado
- PR: [PR #47](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/47) · Qué cambió: un solo marco para paciente y doctor · Tests: 11 más en el front · Pendientes: contenido de las pantallas del doctor, del paciente y del admin
