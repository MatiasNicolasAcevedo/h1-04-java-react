# T-012 · Enable Dependabot for Maven, npm and GitHub Actions
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🤖 agente gratuito
- Fase: P0 Estabilizar
- Rama: `ci/T-012-dependabot` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-007 · Spec/ADR: CONTRIBUTING §8
- Revisa: 🧠 modelo de frontera (toca CI)

## Por qué
No hay actualización automática de dependencias y `npm audit` reporta 24 high (auditoría §4.2, §4.8). Sin CI en verde, los PR de Dependabot no se podrían evaluar.

## Objetivo
Dependabot abre, una vez por semana, PRs agrupados de minor/patch para `server/` (Maven), `client/` (npm) y GitHub Actions.

## Alcance
- Incluye: `.github/dependabot.yml`; nota en CONTRIBUTING §8 si cambia algo.
- **No incluye:** mergear PRs de Dependabot, subir versiones a mano, versiones mayores (las ignora este config: van como tareas 🧠).

## Leer antes
- CONTRIBUTING.md §8 · este archivo (YAML propuesto)

## Archivos previstos
- crear: `.github/dependabot.yml`

## YAML propuesto
```yaml
version: 2
updates:
  - package-ecosystem: maven
    directory: /server
    schedule: { interval: weekly, day: monday }
    open-pull-requests-limit: 3
    commit-message: { prefix: "build(server)" }
    groups:
      server-minor-patch: { update-types: [minor, patch] }
    ignore:
      - dependency-name: "*"
        update-types: ["version-update:semver-major"]
  - package-ecosystem: npm
    directory: /client
    schedule: { interval: weekly, day: monday }
    open-pull-requests-limit: 3
    commit-message: { prefix: "build(client)" }
    groups:
      client-minor-patch: { update-types: [minor, patch] }
    ignore:
      - dependency-name: "*"
        update-types: ["version-update:semver-major"]
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly, day: monday }
    commit-message: { prefix: "ci" }
```

## Tests
- No aplica (configuración). Validar sintaxis: `python3 -c "import yaml; yaml.safe_load(open('.github/dependabot.yml'))"`.

## Criterios de aceptación
- [x] El comando de validación no da error.
- [ ] (👤, después del merge) Habilitar *Settings → Advanced Security → Dependabot version updates*: en un fork no arranca solo. Después, *Insights → Dependency graph → Dependabot* muestra los 3 ecosistemas sin errores (lo comprueba el dueño).
- [x] Los títulos que genera cumplen Conventional Commits (prefijos `build(server)`, `build(client)`, `ci`).

## Notas de implementación
- Diferencia con el YAML propuesto: se ignoran las *minor* de Spring Boot, jjwt y springdoc, que son la tarea del ADR 0003 (3.3 → 3.5 y jjwt 0.11 → 0.12 rompen código). Agrupadas con el resto dejarían en rojo el PR semanal.
- Títulos: Dependabot agrega los dos puntos después del prefijo. Según su código, escribe «bump» en minúscula salvo que todos los commits recientes con prefijo empiecen en mayúscula, y acá no pasa. Falta verlo en el primer PR real.
- En el mismo PR, lo que dejó la revisión de T-007: `ci.yml` usa un grupo por commit en `main` (con tres merges seguidos GitHub cancelaba el del medio) y dos precisiones en STATUS.

## Resultado
- PR: [#20](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/20) · Qué cambió: `.github/dependabot.yml` · Tests agregados: — · Pendientes → 👤 habilitarlo en Settings
