# T-026 · Identify the JWT user by id instead of email
- Estado: En curso · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-026-jwt-subject-user-id` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-024 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (sesión nueva o sub-agente) + 👤 dueño

## Por qué
🔴 El token identifica al usuario por su email (`config/jwt/JwtService.java:28,48`), y cada usuario puede cambiar el suyo. Un token emitido para un email sigue siendo válido aunque ese email pase a ser de otra cuenta. Encontrado y reproducido en la revisión de T-024.

## Objetivo
Un token vale solo para la cuenta que lo pidió, cambie quien cambie de email.

## Alcance
- Incluye: el `subject` del token pasa a ser el id del usuario; `JwtFilter` carga al usuario por id; los tokens con el formato viejo se rechazan con 401/403 (duran 2 h: alcanza con volver a entrar); un token de un usuario que ya no existe da 401/403 y no 500.
- **No incluye:** refresh tokens, revocación, cambiar la duración, la clave o la respuesta del login; permisos por rol (T-009).

## Leer antes
- `config/jwt/JwtService.java` y `config/jwt/JwtFilter.java` (enteros, ~65 líneas cada uno) · `services/impl/LoginServiceImpl.java` · `config/security/UserAccess.java` · `server/src/test/java/io/justina/server/auth/UserAccessIT.java` (estilo)

## Archivos previstos
- modificar: `JwtService.java`, `JwtFilter.java`, `LoginServiceImpl.java`, `UserAccess.java`, los `*IT` que arman tokens, `docs/ARCHITECTURE.md` (§ Autenticación)
- crear: `server/src/test/java/io/justina/server/auth/JwtIdentityIT.java`

## Tests (primero, deben fallar)
- Un token emitido antes de un cambio de email sigue siendo del mismo usuario, y nunca pasa a valer para otra cuenta que tome ese email.
- Token con formato viejo, vencido, con firma inválida y de un usuario borrado → 401/403, nunca 500.

## Criterios de aceptación
- [ ] `JwtIdentityIT` cubre los casos de arriba: falla antes del cambio y pasa después.
- [ ] Login y navegación de los 3 roles desde la pantalla, sin cambios.
- [ ] `./scripts/verify.sh server` verde; cobertura no baja.

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Tests agregados: … · Pendientes → nuevas tareas: …
