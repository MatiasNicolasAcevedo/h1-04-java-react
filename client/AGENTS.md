# client/AGENTS.md

Solo lo específico del front. Lo general está en [../AGENTS.md](../AGENTS.md).

- Entrada `src/main.jsx` → `src/App.jsx` → rutas en `src/Router/Routers.jsx` (470 líneas: leé por rangos) con `PrivateRoute role="DOCTOR|PATIENT|ADMIN"`.
- Pantallas en `src/Components/<Área>/`; piezas reutilizables en `src/helpers/atoms/`; hooks en `src/hooks/`; HTTP solo en `src/services/*.js`; sesión (`authData` = `{ token, role, id }` en `localStorage`) en `src/context/DoctorContext.jsx`.
- Diseño: seguí `../docs/DESIGN.md`; el menú y el marco de cada rol están en `src/Components/Layout/`.
- Estilos: Tailwind (`tailwind.config.js`) + CSS por componente. Imágenes en `src/Assets/` (no las abras: son binarios).
- Muchas pantallas usan **datos de ejemplo** (`src/Components/Patient/Treatment/Nutrition.jsx` y `PhysicalActivity.jsx`, `Doctor/Transplant/*Data.js`, `Admin/Patients.jsx`, `Admin/Doctors.jsx`): no asumas que vienen del back.
- La URL de la API sale de `VITE_API_URL` y se lee solo en `src/services/api.js`: importá `API` de ahí, nunca escribas la URL.
- Comandos (desde `client/`): `npm ci` · `npm run dev` · `npm run lint` · `npm run build` · gate: `../scripts/verify.sh --client`.
- Tests (Vitest + Testing Library + MSW): junto al componente, `X.test.jsx`; copiá `src/Components/Login/Login.test.jsx`. Usá `renderWithProviders` (`src/test/`) y los handlers de `src/test/msw/handlers.js`; para otra respuesta, `server.use(...)` en el test. Un pedido sin handler da error de red (el test sigue en verde si el componente lo atrapa) y lo avisa en la salida.
- Un solo test: `npx vitest run src/ruta/X.test.jsx -t "nombre"` · todos: `npm test` · con cobertura y umbral (lo que corre el gate): `npm run test:coverage`.
- Archivo grande: `src/Components/Patient/Turn/NewTurn/NewTurn.jsx` (994 líneas): nunca lo leas completo.
