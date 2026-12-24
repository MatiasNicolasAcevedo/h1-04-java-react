# T-075 · Crear el manual de usuario
- Estado: Hecha · Prioridad: P2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P2 Terminar
- Rama: `claude/project-thread-k0ewbx` (asignada por la nube) · Depende de: T-060 y los cambios de pantallas en curso (capturas finales) · Spec/ADR: [guía de diseño](../../DESIGN.md)
- Revisa: 🧠 modelo de frontera (sub-agente)

## Por qué
El dueño pidió el 2026-12-24 un manual de usuario claro y una guía para quien usa la app. No había ninguno: el README explica cómo levantar el proyecto, no cómo se usa.

## Objetivo
Cada persona encuentra, en el celular o en la computadora, cómo hacer lo que necesita según su rol, y llega ahí desde la pantalla en la que está.

## Alcance
- Incluye: manual en `/manual` (sin cuenta) con primeros pasos, una guía por rol y preguntas frecuentes; «Ayuda» en el menú, que lo abre en el capítulo de la pantalla; enlace desde el ingreso; versión para imprimir o guardar en PDF; el mismo manual en `docs/MANUAL.md`; capturas automáticas en los dos tamaños.
- **No incluye:** cambiar otras pantallas, un recorrido guiado encima de la app, traducciones.

## Cómo se actualiza
1. El texto está en `client/src/Components/Manual/content/`. `**...**` marca lo que está escrito en la pantalla.
2. `cd client && npm run manual:docs` vuelve a escribir `docs/MANUAL.md`.
3. Si cambió una pantalla: `./scripts/e2e.sh --config=manual/playwright.config.js` levanta la app y saca de nuevo todas las capturas (`client/public/manual-images/`). Para agregar una, sumala a `e2e/manual/screenshots.spec.js`.

`Manual.test.jsx` falla si una pantalla con sesión no está en el manual, si falta o sobra una captura, o si `docs/MANUAL.md` quedó viejo.

## Criterios de aceptación (verificables, de a uno)
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] `/manual` y las 3 guías se leen sin cuenta, sin desborde horizontal en 375 y 1280 px
- [x] «Ayuda» abre en otra pestaña el capítulo de la pantalla (`layouts.test.jsx`, `Manual.test.jsx`)
- [x] Todas las pantallas con sesión tienen su capítulo (`Manual.test.jsx`)
- [x] Cada paso se siguió en la app real: las capturas se sacan haciéndolos
- [x] Impreso, ningún capítulo se corta entre dos hojas

## Notas de implementación
- Incluye lo que cambiaron T-058 (historia clínica), T-060 (limpieza) y T-070 (landing, que ahora enlaza al manual y le presta el encabezado).
- El dictado se describe igual con Groq que con el navegador (T-080): quien lo cambie actualiza el capítulo «Atender una consulta».
- «Ayuda» abre otra pestaña para no perder las notas de una consulta ni un formulario a medio completar.

## Resultado
- PR: #60 · Qué cambió: manual por rol en la app y en `docs/MANUAL.md`, «Ayuda» en cada pantalla y capturas automáticas · Tests agregados: `Manual.test.jsx`, un caso en `layouts.test.jsx` y `e2e/tests/manual.spec.js` · El dictado nuevo (T-080) ya está en el capítulo de la consulta
