# T-085 · Second final check before v0.1.0
- Estado: Hecha · Prioridad: P1 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-8hwiwo` (asignada por la nube) · Depende de: T-063 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
El dueño pidió el 2026-12-24 que el cierre estuviera «doblemente chequeado». Lo hizo otra sesión, partiendo de un clon nuevo.

## Alcance
- Incluye: seguir el README y DEPLOY, recorrer landing, manual y los 3 roles, y corregir lo roto o incoherente. Una sola ronda.
- **No incluye:** mejoras nuevas · publicar la versión (👤 dueño) · los videos ([T-064](../../tasks/T-064-videos.md)).

## Qué se corrigió
- El email de bienvenida prometía actividad física, recordatorios y reportes, que no existen. Ahora dice lo que cada rol puede hacer, enlaza al manual y muestra el nombre siempre como texto.
- El remitente de los emails era siempre el Gmail del equipo original: otro servidor de correo podía rechazarlos. Ahora es `MAIL_USER`, si es una dirección.
- Los pacientes de ejemplo tenían un DNI de 10 números, que el propio formulario rechaza.
- El buscador del admin también busca por correo, y ahora lo dice.
- El README mostraba capturas del diseño viejo. Cantidad de tests al día en TESTING.

## Criterios de aceptación
- [x] `verify.sh`, `e2e.sh` y `docker-smoke.sh` pasan.
- [x] Las 31 pantallas que abren sin un caso en curso, recorridas en 375, 768 y 1280 px no desbordan ni dan errores en la consola.
- [x] Un caso completo en 375 y 1280 px: alta de médico y paciente, contraseña por email, turno, consulta, estudio, receta, próximo turno y lo que ve cada uno después.
- [x] Un respaldo se saca y se restaura en las dos formas de desplegar, con los comandos de DEPLOY.

## Notas de implementación
- `WelcomeEmail` reemplaza dos plantillas casi iguales, en los servicios de pacientes y de doctores.
- Sin verificar: Windows, macOS, Safari y Firefox, HTTPS real, envío real de emails, Cloudinary y el dictado con una clave de Groq.

## Resultado
- PR: [#66](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/66) · Tests: 10 más en el back
