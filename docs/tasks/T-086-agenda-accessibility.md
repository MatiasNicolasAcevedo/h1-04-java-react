# T-086 · Agenda: day names and headings that assistive technology understands
- Estado: Hecha · Prioridad: P2 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-nhepdu` (asignada por la nube) · Depende de: T-085 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
El segundo chequeo final (T-085) pasó axe por la agenda semanal y encontró dos fallas. El dueño aprobó corregirlas el 2026-12-24.
- Los botones de los días muestran «Lun 28», pero su nombre accesible era «Lunes 28 de diciembre: 1 turno»: quien usa la app por voz y dice lo que ve no los podía elegir (WCAG 2.5.3).
- Los títulos salteaban niveles: en la del admin, de `h1` a `h3`; la del doctor no tenía `h1`.

## Alcance
- Incluye: la agenda semanal (`WeekAgenda`) en las pantallas del doctor y del admin.
- **No incluye:** cambios visibles · otras pantallas · sumar axe a los E2E (backlog).

## Criterios de aceptación
- [x] El nombre de cada día empieza con el texto que muestra: «Lun 28 de diciembre: 1 turno».
- [x] Las dos agendas tienen un `h1`, y los títulos no saltean niveles.
- [x] axe, con las reglas WCAG A y AA, las de buenas prácticas y las experimentales, no marca nada en las dos agendas, en 375 y 1280 px.
- [x] La app se ve igual que antes.
- [x] `verify.sh` y `e2e.sh` pasan.

## Notas de implementación
- El `h1` «Turnos» del doctor es solo para lectores de pantalla (`sr-only`): así no cambian la pantalla ni las capturas del manual y de la landing.
- El día se anuncia abreviado («Lun»), porque el nombre tiene que contener el texto visible; el día completo está en el título de la lista.

## Resultado
- PR: [PR #67](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/67) · Tests: 2 más en el front; el E2E del turno busca el día con su nombre nuevo
