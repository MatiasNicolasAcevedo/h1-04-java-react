# Roadmap

Fases e hitos. El detalle de tareas está en [BACKLOG.md](BACKLOG.md); el estado, en [STATUS.md](STATUS.md). Al cerrar cada fase: tag `v0.x.0` + release (ver CONTRIBUTING §7).

## P0 · Estabilizar → `v0.1.0` · ✅ cerrada el 2026-12-23
**Objetivo:** que cualquiera (humano o agente) lo levante, lo verifique y lo cambie con red de seguridad.
**Criterio de salida (verificable):**
- [x] README paso a paso verificado desde cero, incluido el login desde la pantalla contra el back local.
- [x] `./scripts/verify.sh` en verde y CI (`ci.yml`) en verde en `main`.
- [x] Hallazgos 🔴 de seguridad resueltos (registro de admin, credenciales seed, autorización por rol).
- [x] Infraestructura de tests back + front + E2E, con umbral de cobertura fijado.
- [x] Caracterización de los flujos críticos 1, 2 y 7 (`docs/TESTING.md` §6).
- [ ] Protección de `main` configurada (T-011). **Pendiente del 👤 dueño:** se configura en GitHub y no frenó la versión.

Evidencia de cada punto: [T-032](archive/tasks/T-032-close-p0-and-release.md).

**Tareas:** tres iteraciones en el [tablero](BACKLOG.md), cada una con un punto sano para pausar: 1) usable en local y sin la puerta abierta · 2) gate en verde y CI · 3) datos protegidos por rol.

## P1 · Actualizar → `v0.2.0` · 👉 fase actual
**Objetivo:** dependencias y plataforma vigentes, en pasos chicos protegidos por la red de P0.
**Criterio de salida:** Spring Boot 4.x, Java 21, Node 24, React 19, Vite ≥ 7, ESLint 9; `npm audit` sin high/critical; Dependabot activo; Flyway en lugar de `ddl-auto`. Ya está: Spring Boot 4.2 (T-042) y un solo driver de base (T-062).
**Tareas principales:** ver "Backlog" P1 (Vite + React 19, Flyway).

## P2 · Terminar → `v0.3.0`
**Objetivo:** que lo que se ve en pantalla venga del back y funcione.
**Criterio de salida:** sin pantallas con datos mock en los flujos principales; turnos de ejemplo; recuperar contraseña; cada feature con su spec en `docs/specs/` y tests de integración/E2E. Ya está: turnos de ejemplo (T-053), y turnos, consulta y ficha con datos reales (T-040 a T-055); no quedan pantallas con datos de muestra (T-060).
**Tareas principales:** spec de recuperación de contraseña (Backlog P2).

## P3 · Pulir para portfolio → `v1.0.0`
**Objetivo:** pieza de portfolio presentable.
**Criterio de salida:** responsive verificado por E2E en 375/768/1280; accesibilidad básica (axe sin violaciones serias); cobertura ≥ objetivo de TESTING §5; README con capturas propias en `docs/images/`, badges de CI y cobertura, diagrama; demo online estable; licencia definida; release `v1.0.0`. Ya está: landing y manual con capturas propias (T-070, T-075) y despliegue en uno o varios Docker (T-061). Al final, los [videos](tasks/T-064-videos.md).
