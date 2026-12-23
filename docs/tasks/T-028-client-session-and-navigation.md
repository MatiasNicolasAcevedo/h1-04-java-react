# T-028 · Close expired sessions, explain login errors and fix blank or bouncing pages
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `claude/project-thread-i7qpt7` (asignada por la nube) · Depende de: T-006, T-016 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (toca el flujo de sesión)

## Por qué
Fallas que nota quien usa la app, confirmadas con el back local antes de tocar nada:
- con la clave incorrecta, el login muestra el texto «ErrorMessage»;
- con el token vencido, la app sigue abierta: «Turnos» dice «No se encontraron citas» y el doctor ve «Error fetching doctor data»;
- `/consultation`, `/previous-consultation` y `/patientRecord` quedan en blanco si se abren escribiendo la dirección;
- el botón Atrás vuelve a la página privada, que redirige otra vez.

Al revisarlas apareció otra más seria: `/medicalHistory` sin paciente, y «Historia Clinica» desde «Consulta», usan el id del **doctor** como id de paciente y muestran la historia de otra persona.

## Objetivo
Cada caso termina en una pantalla que se entiende, y nunca en los datos de otro paciente.

## Alcance
- Incluye: `authFetch` en `services/api.js` (un 401 cierra la sesión y el login lo explica), mensajes del login, `replace` en las redirecciones, volver a la lista si falta el paciente, pasar el paciente de «Consulta» a la historia.
- **No incluye:** turnos (T-029), partir `Routers.jsx`, separar `AuthContext`, pantallas con datos de ejemplo.

## Tests (bugfix: escribir primero y verlos fallar)
1. `Login.test.jsx`: clave incorrecta (401) y formato rechazado (400) → mensaje claro; sin conexión y 500 → pide probar más tarde.
2. `PrivateRoute.test.jsx`: Atrás funciona; un 401 cierra la sesión y lo explica; un 403 o la respuesta tardía de otra sesión no la cierran.
3. `doctorPagesWithoutPatient.test.jsx`: las 4 pantallas sin paciente van a la lista; con paciente lo muestran; la historia es la del paciente elegido.

## Criterios de aceptación
- [x] Los tests nuevos pasan; 11 de los 21 fallan con el código anterior.
- [x] Manual: con un token inválido contra el back local, los 3 roles llegan al login con «Tu sesión venció».
- [x] Manual: las 31 rutas privadas abren sin errores ni pantallas en blanco, en 375 y 1280 px.
- [x] `./scripts/verify.sh` pasa.

## Notas de implementación
- Un 401 cierra la sesión; un 403 no (la sesión vale, el rol no alcanza). Antes, cualquier error al pedir los doctores la cerraba, incluso un 500.
- El login trata el 400 como credenciales incorrectas: la API rechaza por formato una clave corta antes de compararla.
- `PreviousConsultation` pedía los turnos con el id del doctor como si fuera de paciente y descartaba la respuesta: se quitó el pedido.

## Resultado
- PR: [#27](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/27) · Qué cambió: ver Alcance · Tests agregados: 15 · Pendientes → backlog: `QueryCompletion` muestra siempre «Laura Gomez»
