---
name: revisar
description: Revisa un PR del proyecto con el protocolo de revisión y publica el veredicto como comentario.
argument-hint: "<número de PR>"
disable-model-invocation: true
---

Seguí `docs/agents/reviewer.md` para el PR #$ARGUMENTS. Si no se indicó número, revisá el único PR abierto; si hay más de uno, preguntá cuál.

No lo uses en la misma sesión que implementó el PR: en ese caso avisá y pedí una sesión nueva.
