# T-031 · Stop assuming there is a deployment
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `claude/…` (asignada por la nube) · Depende de: T-030 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (configuración y CORS)

## Por qué
El dueño confirmó el 2026-12-22 que no hay nada desplegado. El código todavía apunta a direcciones que ya no existen: el build del front, el ping, Swagger, el CORS y el enlace «iniciar sesión» de los emails de bienvenida.

## Objetivo
Ninguna dirección pública escrita en el código: se definen al publicar, y si falta una obligatoria el error lo dice.

## Alcance
- Incluye: `VITE_API_URL` obligatoria en `npm run build`; `CLIENT_URL` (nueva, opcional) para el CORS y los emails; `KEEP_ALIVE_URL` sin valor por defecto; Swagger solo con el servidor local; README, SETUP, STATUS, backlog.
- **No incluye:** borrar `server/Dockerfile`, `client/firebase.json` ni el ping, que sirven para volver a publicar; renombrar `/v1/api/render/health`; reescribir auditorías, `docs/archive/` ni tareas cerradas.

## Tests
1. `buildConfig.test.js`: el build falla sin `VITE_API_URL` y dice qué falta.
2. `ClientUrlIT`: el CORS acepta solo el front configurado. `InitialPasswordIT`: el email enlaza a ese front.
3. `ServerWakeUpSchedulerIT`: el ping habilitado sin dirección explica qué falta.

## Criterios de aceptación
- [x] `npm run build` falla sin `VITE_API_URL`, aunque `client/.env` tenga la local.
- [x] No quedan direcciones de Render, Firebase ni Vercel en el código de la app.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan.

## Notas de implementación
- `client/.env.production` deja `VITE_API_URL` vacía: Vite también lee `client/.env` en ese build, y así la dirección local no termina publicada.
- `verify.sh` compila con la dirección local, porque solo comprueba que compile.

## Resultado
- PR: [#31](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/31) · Qué cambió: ver Alcance · Tests agregados: 5 · Pendientes: ninguno
