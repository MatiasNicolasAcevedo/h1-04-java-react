# T-007 · Add CI workflow running verify on push and PR
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `ci/T-007-ci-workflow` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-001, T-004, T-005, T-018 (verify en verde) · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (sesión nueva, o sub-agente si el dueño lo pide) + 👤 dueño

## Por qué
No hay CI (auditoría §4.8). Agregarlo mientras `verify.sh` falla dejaría `main` en rojo permanente.

## Objetivo
Cada push a `main` y cada PR corren `scripts/verify.sh` en GitHub Actions, con caché de Maven y npm y reportes de cobertura como artefacto.

## Alcance
- Incluye: `.github/workflows/ci.yml`; badge de CI en `README.md`; en STATUS "CI en main". Agregado al hacerla: `pr-title.yml` con `pull_request` (daba `startup_failure`) y T-011 al día.
- **No incluye:** E2E (T-010), deploy, Dependabot (T-012).

## Leer antes
- `scripts/verify.sh` · `.github/workflows/pr-title.yml` (estilo)

## Archivos previstos
- crear: `.github/workflows/ci.yml` · modificar: `README.md` (badge), `docs/STATUS.md`, `.github/workflows/pr-title.yml`, `docs/tasks/T-011-owner-branch-protection.md`

## YAML propuesto (validar antes de commitear)
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: '21', cache: maven }
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: npm, cache-dependency-path: client/package-lock.json }
      - run: ./scripts/verify.sh
        env: { VERIFY_LOG_DIR: verify-logs }
      - if: always()
        uses: actions/upload-artifact@v4
        with:
          name: verify-reports
          path: |
            verify-logs/
            server/target/site/jacoco/
            client/coverage/
          if-no-files-found: ignore
```
(Testcontainers usa el Docker que trae `ubuntu-latest`.)

## Tests
- El workflow es la prueba: un PR de prueba con un test roto debe quedar en rojo (probarlo en una rama y descartar el commit).

## Criterios de aceptación
- [x] El job `verify` corre en este mismo PR y queda en verde.
- [x] Un commit temporal que rompe un test hace fallar el job (evidencia en el PR; luego se revierte).
- [x] Artefacto `verify-reports` con `jacoco/` disponible.
- [x] Badge de CI en el README apuntando a `ci.yml`.
- [x] Instrucción al dueño en el PR: agregar `verify` como check requerido (T-011).

## Notas de implementación
- Diferencias con el YAML propuesto: acciones en su versión mayor actual (las v4 usan Node 20, sin soporte), checkout sin guardar credenciales, y en `main` no se cancelan corridas para que cada commit conserve su resultado.
- `pr-title.yml` no arrancaba porque GitHub bloquea `pull_request_target` por defecto en repos públicos desde el 2026-12-02 ([anuncio](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/)). Con `pull_request` funciona y el token es de solo lectura. Contrapartida: el workflow sale de la rama del PR, así que un PR puede modificar su propio control; se ve en el diff. La acción, que es de un tercero, queda fijada por SHA.

## Resultado
- PR: [#18](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/18) · Qué cambió: `verify` y `conventional-title` corren en cada PR, y `verify` también en `main` · Tests agregados: — · Pendientes → 👤 marcar los dos checks como requeridos (T-011)
