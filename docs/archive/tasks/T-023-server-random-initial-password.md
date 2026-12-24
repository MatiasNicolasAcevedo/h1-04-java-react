# T-023 · Give new doctors and patients a random initial password
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-023-random-initial-password` (crearla desde `main` actualizado antes del primer commit) · Depende de: T-001 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (sesión nueva o sub-agente) + 👤 dueño

## Por qué
🔴 Toda cuenta que da de alta un admin nace con la misma contraseña, escrita en el código de un repo público: `DEFAULT_PASSWORD` en `services/impl/PatientServiceImpl.java:47` y `services/impl/DoctorServiceImpl.java:48`. Quien sepa el email entra a esa cuenta. Encontrado en T-008.

## Objetivo
Cada alta genera una contraseña aleatoria, que se envía solo en el email de bienvenida.

## Alcance
- Incluye: un generador con `SecureRandom` que cumpla el formato de `LoginRequestDTO` (mayúscula, número y uno de `@$!%*?&`; 16 caracteres), usado en los dos servicios; quitar las dos constantes.
- **No incluye:** obligar a cambiarla al primer ingreso, recuperar contraseña (backlog P2), cambiar el email ni qué pasa si el envío falla (hoy se registra y el alta sigue).

## Leer antes
- `DoctorServiceImpl.java` (L44–126) · `PatientServiceImpl.java` (L44–131) · `LoginRequestDTO.java`

## Archivos previstos
- modificar: `DoctorServiceImpl.java`, `PatientServiceImpl.java`
- crear: `server/src/main/java/io/justina/server/util/PasswordGenerator.java`, `PasswordGeneratorTest.java`, `server/src/test/java/io/justina/server/auth/InitialPasswordIT.java`

## Tests
- `PasswordGeneratorTest`: cumple el formato y no repite, sobre muchas muestras.
- `InitialPasswordIT` (con `EmailService` simulado): alta de paciente y de doctor → la contraseña del email permite entrar, dos altas tienen contraseñas distintas y la vieja no sirve.

## Criterios de aceptación
- [x] `grep -rn "DEFAULT_PASSWORD" server/src/main` sin resultados.
- [x] Los tests fallan antes del cambio y pasan después; `./scripts/verify.sh server` verde.
- [x] La contraseña no aparece en logs ni en la respuesta de la API.
- [x] El PR avisa al dueño: con el email sin configurar, la cuenta nueva queda sin una contraseña conocida (un admin puede fijarla con `updateUserPassword`).

## Notas de implementación
- Tests primero: 4 de los 8 casos de `InitialPasswordIT` fallaban (la contraseña vieja entraba y dos altas la compartían, en doctor y en paciente).
- El grep del primer criterio, tal como está escrito, todavía encuentra 3 líneas: son `SEED_DEFAULT_PASSWORD` (T-008), otra variable. Las dos constantes de esta tarea ya no están.
- El generador no usa `&`, aunque el login lo acepta: la contraseña va dentro de un email HTML y ahí podría leerse distinta. Tampoco usa caracteres que se confunden (I, O, l, 0, 1).
- `EmailService` se simula en `@IntegrationTest`, no en la clase: así todos los `*IT` siguen compartiendo contexto y ninguno intenta enviar emails.
- No hace falta migrar cuentas: `ddl-auto=create-drop` borra la base en cada arranque.
- Encontrado de paso (backlog): el login escribe la contraseña en los logs del back.

## Resultado
- PR: #10 · Qué cambió: `PasswordGenerator`, `DoctorServiceImpl`, `PatientServiceImpl`, docs · Tests agregados: `InitialPasswordIT` (8 casos), `PasswordGeneratorTest` (4) · Pendientes → backlog: contraseña en los logs del login
