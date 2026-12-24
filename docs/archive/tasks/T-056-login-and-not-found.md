# T-056 · Login and not found pages with the shared pieces
- Estado: Hecha · Prioridad: P2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: T-055 · Spec/ADR: [guía de diseño](../../DESIGN.md)
- Revisa: 🧠 sub-agente

## Por qué
En el ingreso, el botón «Continuar» era blanco sobre celeste: su color de fondo no existía en los estilos y casi no se veía. La página no encontrada mostraba solo «Error404», sin forma de volver.

## Objetivo
Entrar es claro desde la primera pantalla, y quien llega a una dirección que no existe sabe cómo seguir.

## Alcance
- Incluye: ingreso y página no encontrada con `Button`, `InputComponent` y `SucessModal` · explicar a quién pedirle una contraseña nueva · borrar los botones y piezas viejas que ya nadie usa.
- También: sale `@iconify/react`, que pedía los íconos a internet y ya no se usa.
- **No incluye:** recuperar la contraseña (falta en la API, en el backlog) · landing y descarga.

## Leer antes
- `client/src/Components/Login/Login.jsx`, `client/src/Components/Error404/Error404.jsx`

## Tests
- `Error404.test.jsx` y un caso más en `Login.test.jsx`; los E2E de ingreso pasan sin cambios.

## Criterios de aceptación
- [x] El botón para entrar se ve y cumple el contraste.
- [x] Los usuarios de ejemplo solo aparecen donde hay contraseña de ejemplo, y dicen para qué son.
- [x] «Olvidé mi contraseña» dice qué hacer hoy.
- [x] La página no encontrada lleva al inicio de cada rol, o a la principal sin sesión.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- `ButtonComponent` armaba la clase del color con texto (`bg-${theme}`), y Tailwind no genera clases que no lee completas.

## Resultado
- PR: [PR #56](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/56) · Qué cambió: ingreso y página no encontrada claros · Tests: 5 más en el front · Pendientes: recuperar la contraseña (backlog)
