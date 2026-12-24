# T-013 · Run the Render keep-alive ping only when enabled by property
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P0 Estabilizar
- Rama: `fix/T-013-keepalive-only-in-prod` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-001 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (toca configuración)

## Por qué
`util/ServerWakeUpScheduler.java` hace `GET https://h1-04-java-react-qrtk.onrender.com/v1/api/render/health` cada 14 min en **todos** los entornos (local, tests, CI), con `System.out/err` (auditoría §4.3).

## Objetivo
El ping solo corre si `app.keep-alive.enabled=true` (variable `KEEP_ALIVE_ENABLED`, por defecto `false`); la URL sale de `app.keep-alive.url`.

## Alcance
- Incluye: `@ConditionalOnProperty(name = "app.keep-alive.enabled", havingValue = "true")` en la clase; propiedades `app.keep-alive.enabled=${KEEP_ALIVE_ENABLED:false}` y `app.keep-alive.url=${KEEP_ALIVE_URL:https://h1-04-java-react-qrtk.onrender.com}` en `application.properties`; logger SLF4J en vez de `System.out/err`; fila en `docs/SETUP.md` (variables).
- Incluye también: quitar el `@MockBean(ServerWakeUpScheduler.class)` de `server/src/test/java/io/justina/server/IntegrationTest.java`, que existe solo por este problema.
- **No incluye:** otras propiedades, `Dockerfile`, el endpoint de health.

## Leer antes
- `server/src/main/java/io/justina/server/util/ServerWakeUpScheduler.java` (27 líneas)
- `server/src/main/resources/application.properties` · test de referencia de T-001

## Archivos previstos
- modificar: `ServerWakeUpScheduler.java`, `application.properties`, `docs/SETUP.md`
- crear: `server/src/test/java/io/justina/server/util/ServerWakeUpSchedulerIT.java`

## Tests
- IT: por defecto el contexto **no** tiene el bean `ServerWakeUpScheduler`; con `@TestPropertySource(properties = "app.keep-alive.enabled=true")` **sí** lo tiene (sin esperar al schedule).

## Pasos sugeridos
1. Escribir el IT (falla el caso "por defecto no existe").
2. Anotar la clase, inyectar la URL con `@Value`, cambiar a logger.
3. Agregar las propiedades y la fila de SETUP. Mencionar en el PR: **el dueño debe definir `KEEP_ALIVE_ENABLED=true` en Render**.

## Criterios de aceptación
- [x] `ServerWakeUpSchedulerIT` (2 casos) pasa; `./scripts/verify.sh server` verde; cobertura no baja.
- [x] Arrancando en local, `.dev-logs/server.log` no contiene `Health Check Result` ni `Error al realizar el Health Check`.
- [x] `grep -n "System\.\(out\|err\)" server/src/main/java/io/justina/server/util/ServerWakeUpScheduler.java` sin resultados.
- [x] El PR indica la variable que hay que configurar en Render.

## Notas de implementación
- El caso "habilitado" levanta un servidor HTTP local y apunta `app.keep-alive.url` ahí: con la URL por defecto, el test llamaría a producción al arrancar. De paso comprueba que el ping llega a `/v1/api/render/health`.
- Sin el `@MockBean`, el test por defecto comprueba que el bean no existe: antes del cambio fallaba.
- Al deployar, sin `KEEP_ALIVE_ENABLED=true` en Render el ping deja de correr y el plan gratuito puede dormir el back.

## Resultado
- PR: #14 · Qué cambió: el ping depende de `KEEP_ALIVE_ENABLED` (apagado por defecto), la URL sale de `KEEP_ALIVE_URL` y los mensajes van al logger · Tests agregados: `ServerWakeUpSchedulerIT` (2 casos) · Pendientes → nuevas tareas: ninguna; 👤 definir la variable en Render si se quiere el ping
