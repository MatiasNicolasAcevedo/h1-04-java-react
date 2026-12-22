# T-022 · Apply npm audit fix within current version ranges
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P0 Estabilizar
- Rama: `build/T-022-npm-audit-fix` (crearla desde `main` actualizado antes del primer commit) · Depende de: — · Spec/ADR: —
- Revisa: 🤖 agente gratuito (chat nuevo) · S, solo cambia el lockfile

## Por qué
Entre 2026-10-10 y 2026-12-22 `npm audit` pasó de 0 a 2 vulnerabilidades críticas (`cross-spawn` y `vite`) sin que cambiara el código: 35 en total. Parte se corrige sin cambiar versiones mayores.

## Objetivo
`client/package-lock.json` con los parches disponibles dentro de los rangos de `package.json`, sin cambios de comportamiento.

## Alcance
- Incluye: `npm audit fix` (sin `--force`) y nada más.
- **No incluye:** `npm audit fix --force`, cambiar `package.json`, versiones mayores de Vite o React Router, quitar `react-simple-chatbot` (backlog P1).

## Leer antes
- Nada: no abras `package-lock.json`.

## Archivos previstos
- modificar: `client/package-lock.json`, `docs/STATUS.md` (fila "Dependencias vulnerables")

## Tests
- Verificación por build y lint. Si T-006 ya está mergeada, también `npm test`.

## Pasos sugeridos
1. `cd client && npm ci && npm audit fix`
2. `git diff --stat`: solo tiene que aparecer `client/package-lock.json`.

## Criterios de aceptación
- [x] `git diff main --stat -- client` muestra solo `client/package-lock.json`.
- [x] `npm audit` baja respecto de `main` (referencia del 2026-12-22, probada en una copia: 35 → 18; críticas 2 → 1; altas 23 → 9). Los avisos nuevos posteriores pueden mover estos números.
- [x] `./scripts/verify.sh client` sin regresiones (el lint no suma problemas).
- [x] `npm run dev` levanta y se ven la landing y `/login`.

## Notas de implementación
- La hizo el 🧠 (estaba asignada al 🤖) porque el dueño pidió avanzar con la cola. Está apilada sobre el PR #11, así que el primer criterio se midió contra esa rama y no contra `main`, que todavía no tiene los PR #3 a #11.
- `npm audit fix` se corrió hasta que dejó de cambiar el lockfile: la primera pasada deja 18 vulnerabilidades, la segunda 14 y la tercera no cambia nada.
- Versiones directas que se movieron: `vite` 5.3.3 → 5.4.21, `react-router-dom` 6.26.0 → 6.30.6, `@vitejs/plugin-react` 4.3.1 → 4.7.0 y `postcss` 8.4.39 → 8.5.35. El único salto mayor es transitivo (`jsesc` 2 → 3, lo pide `@babel/generator`).
- `npm audit` sigue diciendo "fix available" para `source-map-resolve` y `decode-uri-component`, pero no lo aplica: dependen de `react-simple-chatbot`.
- Pendiente: nada. Próximo paso: revisión.

## Resultado
- PR: #12 · Qué cambió: `client/package-lock.json`; `npm audit` 35 → 14 (críticas 2 → 1, altas 23 → 9) · Tests agregados: — (el front todavía no tiene, T-006)
- Verificación: `verify.sh server` ✅ 56 tests; `verify.sh client` build ✅ y lint con los mismos 87 problemas de antes; landing y `/login` con `npm run dev` a 375 y 1280 px, capturas idénticas a las de antes.
- Pendientes: la crítica de Vite, las 8 altas del chatbot y la de React Router piden versiones mayores; ya están en el backlog P1.
