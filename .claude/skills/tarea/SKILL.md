---
name: tarea
description: Implementa la próxima tarea de la cola (o la indicada), la hace revisar por un sub-agente y deja el PR listo para que el dueño lo mergee.
argument-hint: "[T-NNN]"
disable-model-invocation: true
---

Tarea pedida: `$ARGUMENTS` (vacío = la primera de la cola de `docs/BACKLOG.md`).

Seguí `docs/agents/implementer.md` de principio a fin, con estas precisiones:

1. **Si se indicó una tarea** que no es la primera: comprobá que sus dependencias ("Depende de") estén mergeadas. Si falta alguna, decilo y terminá.
2. **PR:** este comando es el pedido del dueño de abrirlo. En draft desde el primer commit, contra `main` de **este fork**.
3. **Revisión:** este comando también es el pedido explícito del dueño (`CONTRIBUTING.md` §4) para revisar **este** PR con un sub-agente. Con la tarea cerrada (paso 10), lanzá uno con contexto limpio y solo este encargo: «Seguí `docs/agents/reviewer.md` para el PR #N, en modo sub-agente». Corregí los bloqueantes en la misma rama; máximo 2 rondas y después escalá al dueño.
4. **No mergees:** este comando no lo autoriza.
5. **Una tarea y nada más.** Terminá con el traspaso: qué mergear (link al PR) y, después, `/tarea` en una sesión nueva.
