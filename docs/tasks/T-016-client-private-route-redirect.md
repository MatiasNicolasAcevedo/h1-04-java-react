# T-016 · Redirect unauthenticated users in PrivateRoute instead of loading forever
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P0 Estabilizar
- Rama: `fix/T-016-private-route-redirect` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-006 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (toca el flujo de sesión)

## Por qué
`client/src/Router/PrivateRoute.jsx:8-20`: `loading` empieza en `true` y solo pasa a `false` cuando `authData !== null`. Sin sesión, la ruta privada muestra "Loading..." para siempre en vez de redirigir a `/` (auditoría §4.4). Además `DoctorContext` restaura `authData` de `localStorage` en un `useEffect` (`client/src/context/DoctorContext.jsx:26-33`), así que en el primer render siempre es `null`.

## Objetivo
Sin sesión → redirección a `/`; con sesión de otro rol → `/`; con el rol correcto → se ve la página, también al recargar.

## Alcance
- Incluye: inicializar `authData` en `DoctorContext` de forma síncrona (`useState(() => JSON.parse(localStorage.getItem('authData')) ?? null)` con try/catch) y quitar el estado `loading` de `PrivateRoute`.
- **No incluye:** cambiar `Routers.jsx`, separar el contexto, expiración del token.

## Leer antes
- `client/src/Router/PrivateRoute.jsx` (36 líneas) · `client/src/context/DoctorContext.jsx` (L1-35)
- Test de referencia de T-006 (`client/src/Components/Login/Login.test.jsx`) y su `renderWithProviders`

## Archivos previstos
- modificar: `PrivateRoute.jsx`, `DoctorContext.jsx` · crear: `client/src/Router/PrivateRoute.test.jsx`

## Tests (bugfix: escribir primero y verlos fallar)
1. Sin `authData` en `localStorage` → renderiza la ruta `/` (no "Loading...").
2. `authData` con `role: "PATIENT"` en una ruta `role="DOCTOR"` → `/`.
3. `authData` con `role: "DOCTOR"` en una ruta `role="DOCTOR"` → renderiza el hijo.

## Criterios de aceptación
- [x] `npx vitest run src/Router/PrivateRoute.test.jsx` pasa (3 casos); el caso 1 fallaba antes del fix (evidencia en el PR).
- [x] Manual: sin sesión, abrir http://localhost:5173/patient redirige a `/`; logueado como paciente y recargando `/patient` se queda en `/patient`.
- [x] `./scripts/verify.sh client` sin regresiones; cobertura no baja.

## Notas de implementación
- Antes del fix fallaban 2 de los 4 casos: sin sesión (quedaba en «Loading...») y con un `authData` que no es JSON válido (la app se rompía al arrancar). Ese segundo caso se sumó a los 3 pedidos porque el `try/catch` del alcance lo cubre.
- La sesión se lee de `localStorage` antes del primer render, así que al recargar no se confunde con «sin sesión».
- Comprobado en el navegador contra el back local, con los 3 roles: sin sesión va a `/`, al recargar se queda en su página y la de otro rol lleva a `/`.

## Resultado
- PR: [#24](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/24) · Qué cambió: `PrivateRoute` sin estado de carga y `DoctorContext` con la sesión desde el primer render · Tests agregados: `PrivateRoute.test.jsx` (4 casos) · Pendientes → nuevas tareas: ninguna
