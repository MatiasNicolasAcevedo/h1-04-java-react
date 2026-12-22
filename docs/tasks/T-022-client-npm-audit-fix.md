# T-022 · Apply npm audit fix within current version ranges
- Estado: En curso · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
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
- [ ] `git diff main --stat -- client` muestra solo `client/package-lock.json`.
- [ ] `npm audit` baja respecto de `main` (referencia del 2026-12-22, probada en una copia: 35 → 18; críticas 2 → 1; altas 23 → 9). Los avisos nuevos posteriores pueden mover estos números.
- [ ] `./scripts/verify.sh client` sin regresiones (el lint no suma problemas).
- [ ] `npm run dev` levanta y se ven la landing y `/login`.

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Tests agregados: — · Pendientes → nuevas tareas: …
