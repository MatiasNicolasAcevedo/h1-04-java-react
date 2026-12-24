# T-062 · Remove unused server code and log errors properly
- Estado: En revisión · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-2iu6eg` (asignada por la nube) · Depende de: T-061 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
El back arrastraba dependencias, clases y una tabla que nadie usa, e imprimía errores en la consola con datos personales. Eso confunde a quien lee el proyecto y ensucia los logs.

## Alcance
- Salen el driver de MySQL, `javax.mail-api`, la entidad `CrossTransplant` y 4 clases de `exceptions/` sin uso.
- Los errores de correo se registran con el logger, sin el mensaje, que puede traer la dirección del paciente. No quedan `System.err` ni `printStackTrace`.
- `Appointment`, `Doctor`, `Patient`, `User` y `Financier` ya no se imprimen entre sí sin fin.
- Swagger muestra una descripción real de la API, sin los textos de plantilla.
- **No incluye:** el campo `crossTransplant` de `Patient`, que la API sigue guardando.

## Criterios de aceptación
- [x] Imprimir entidades enlazadas termina (`LinkedEntitiesToStringTest`).
- [x] `./scripts/verify.sh --server` pasa.

## Notas de implementación
- En una base que ya existía, la tabla `cross_transplant` queda vacía y sin uso: `update` no borra tablas. No molesta.

## Resultado
- PR: [PR #64](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/64) · Tests: `LinkedEntitiesToStringTest`, `EmailServiceTest`
