# T-063 · Tidy the docs and trim the backlog
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-2iu6eg` (asignada por la nube) · Depende de: T-062 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
Con 58 tareas hechas mezcladas con las pendientes y un backlog de más de 50 líneas, no se veía qué falta de verdad.

## Alcance
- `docs/tasks/` queda solo con lo pendiente; lo hecho pasa a `docs/archive/tasks/`, con los enlaces corregidos.
- El backlog se agrupa en tres temas y conserva lo que mejora la app o su mantenimiento.
- `STATUS`, `ROADMAP` y el ADR 0001 reflejan el cierre. Los videos quedan como última etapa: [T-064](../../tasks/T-064-videos.md).
- `DEPLOY`: restaurar un respaldo se hace todo o nada, y avisa qué pasa al cambiar `DB_PASSWORD`.
- **No incluye:** cambios en la app.

## Criterios de aceptación
- [x] Ningún enlace interno de la documentación apunta a un archivo que no existe.
- [x] El comando de restauración funciona dos veces seguidas en PostgreSQL 16 y, con un respaldo vacío, cortado o con errores, no toca los datos.

## Resultado
- PR: [PR #65](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/65) · Tests: — (solo documentación)
