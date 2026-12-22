# T-011 · Configure main branch protection (owner)
- Estado: Lista · Prioridad: P0 · Esfuerzo: S · Ejecuta: 👤 dueño (no lo hace un agente)
- Fase: P0 Estabilizar
- Rama: — (configuración en GitHub) · Depende de: — (los checks `verify` y `conventional-title` existen desde T-007) · Spec/ADR: CONTRIBUTING §6
- Revisa: —

## Por qué
La API de GitHub muestra `main` como protegida, pero las reglas exactas no son visibles para los agentes (auditoría §4.9). El flujo de CONTRIBUTING asume PR obligatorio, CI requerido y squash.

**Visto por API el 2026-12-22:** protección activa pero **sin checks requeridos**; *merge commits* y *rebase* siguen permitidos; las ramas no se borran al mergear; sin rulesets.

## Pasos (GitHub web)
1. **Settings → General → Pull Requests:** desmarcar *Allow merge commits* y *Allow rebase merging*; dejar solo **Allow squash merging** con *Default commit message* = **Pull request title**. Marcar **Automatically delete head branches**.
2. **Settings → Rules → Rulesets → New branch ruleset** (o editar la regla existente en *Branches*):
   - Nombre `main`, *Enforcement status* **Active**, *Target branches* → *Include default branch*.
   - ✅ **Restrict deletions** · ✅ **Block force pushes** · ✅ **Require linear history**.
   - ✅ **Require a pull request before merging** · *Required approvals*: `0` mientras revisan agentes con la misma cuenta (la revisión va como comentario con veredicto); `1` si se agrega una cuenta bot/App revisora.
   - ✅ **Require status checks to pass** · ✅ *Require branches to be up to date before merging* · agregar **`verify`** y **`conventional-title`** (se reportan en cada PR desde T-007) y `e2e` (cuando exista T-010). ⚠️ Un check requerido que no se reporta traba todos los PR: antes de agregarlo, comprobá que aparece en la pestaña *Checks* de un PR reciente.
   - *Bypass list*: vacía (o solo tu usuario para emergencias).
3. Guardar.

Equivalente por CLI (opcional): `gh api -X PUT repos/MatiasNicolasAcevedo/h1-04-java-react/branches/main/protection --input protection.json` con los mismos valores.

## Criterios de aceptación
- [ ] Un push directo a `main` es rechazado.
- [ ] Un PR sin los checks requeridos en verde no se puede mergear.
- [ ] Solo aparece el botón *Squash and merge*.
- [ ] Al mergear, la rama se borra sola.
- [ ] Anotar en `docs/STATUS.md` (próximo PR que toque el tablero) que la protección está activa y qué checks exige.

## Resultado
- Fecha: … · Checks requeridos: … · Notas: …
