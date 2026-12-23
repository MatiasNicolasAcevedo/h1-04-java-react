# Justina.io · client

SPA en React 18 + Vite 5 + Tailwind 3. Vistas por rol:

- **Doctor:** ver pacientes y turnos del día, ficha e historia clínica, seguimiento del tratamiento, recetas, consulta con dictado por voz.
- **Paciente:** turnos (pedir, ver, calendario), plan de tratamiento (medicación, nutrición, actividad física, estudios), descarga de historia clínica, configuración de perfil.
- **Admin:** agenda, alta/edición de doctores y pacientes, trasplante cruzado.

Proyecto completo, stack y paso a paso del entorno entero: [README raíz](../README.md).

## Correr solo el front

Requisitos: Node 22 (`nvm install` en la raíz del repo usa `.nvmrc`). Comandos desde `client/`.

**1. Instalar dependencias.**

```bash
npm ci
```

Resultado esperado: `added N packages` sin errores.

**2. Crear `client/.env`** (una sola vez).

```bash
cp .env.example .env
```

Resultado esperado: existe `client/.env`, ignorado por git.

**3. Levantar el servidor de desarrollo.**

```bash
npm run dev
```

Resultado esperado: `Local: http://localhost:5173/`. Al abrirla se ve la landing de Justina.io.

El front usa la API de `VITE_API_URL`: en desarrollo, la de `client/.env` (por defecto `http://localhost:8080`); `npm run build` exige exportarla (`VITE_API_URL=https://… npm run build`) y falla si falta. El back local se levanta con los pasos 3–5 del [README raíz](../README.md#paso-a-paso).

**4. Verificar.**

```bash
../scripts/verify.sh --client
```

Resultado esperado: `client: ✅ deps ✅ lint ✅ tests ✅ build` y `RESULT: ✅ PASS`.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` (o `npm start`) | Servidor de desarrollo de Vite en el puerto 5173 |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve `dist/` para probar el build |
| `npm run lint` | ESLint (falla con cualquier warning) |
| `npm test` | Tests con Vitest; la API se simula con MSW, no hace falta el back |
| `npm run test:coverage` | Tests + cobertura en `coverage/`; falla si baja del umbral |

Un solo archivo de tests: `npx vitest run src/Components/Login/Login.test.jsx`. Cómo escribirlos: [docs/TESTING.md](../docs/TESTING.md).

## Estructura

```
src/
  main.jsx, App.jsx         entrada
  Router/                   Routers.jsx (rutas) y PrivateRoute.jsx (protección por rol)
  context/DoctorContext.jsx sesión (token, rol, id) y datos compartidos
  services/                 llamadas HTTP a la API
  Components/<Área>/        pantallas: Admin, Doctor, Patient, Landing, Login, ...
  helpers/atoms/            componentes reutilizables (botones, inputs, cards)
  hooks/                    useSpeechRecognition
  test/                     preparación de los tests: MSW y renderWithProviders
  Assets/                   imágenes y PDFs
```

Hoy no hay nada desplegado; para publicar: [docs/SETUP.md](../docs/SETUP.md#publicar-opcional). Contexto para agentes: [AGENTS.md](AGENTS.md).
