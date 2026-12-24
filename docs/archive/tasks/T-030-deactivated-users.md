# T-030 · Keep deactivated users out
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `claude/…` (asignada por la nube) · Depende de: T-026, T-029 · Spec/ADR: [permisos por rol](../../specs/authorization.md)
- Revisa: 🧠 modelo de frontera (seguridad)

## Por qué
`User.isEnabled()` ignora `isActive`: desactivar a un usuario no le impide entrar ni seguir usando su token.

## Objetivo
Desactivar una cuenta la deja afuera en el momento.

## Alcance
- Incluye: `User.isEnabled()`, `UserServiceImpl.loadUserById`, mensaje del login; de la revisión del PR #29, el doble clic en «Confirmar» de «Nuevo turno» y 2 tests.
- **No incluye:** reactivar cuentas, `deleteUser` (backlog).

## Tests (bugfix: escribir primero y verlos fallar)
1. `JwtIdentityIT`: el token y el login de un usuario desactivado responden 401; el login, con el mismo mensaje que una clave incorrecta.
2. `NewTurn.test.jsx`: un doble clic reserva una vez; no se ofrece una hora que el paciente ya tiene con otro doctor; se ignora la respuesta tardía de otro día.

## Criterios de aceptación
- [x] Los 2 tests del back y el del doble clic fallan con el código anterior y pasan con el nuevo.
- [x] `./scripts/verify.sh` pasa.

## Notas de implementación
- Spring controla la baja antes de comparar la clave, por eso el mensaje es genérico: uno propio diría quién tiene cuenta.

## Resultado
- PR: [#30](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/30) · Qué cambió: ver Alcance · Tests agregados: 5 · Pendientes → backlog: reactivar usuarios
