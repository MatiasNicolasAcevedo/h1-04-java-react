# T-070 · Rebuild the landing and the install page
- Estado: En revisión · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P2 Terminar
- Rama: `claude/project-thread-9o7123` (asignada por la nube) · Depende de: T-060 · Spec/ADR: [DESIGN](../DESIGN.md)
- Revisa: 🧠 sub-agente

## Por qué
El dueño pidió una landing atractiva para el portfolio y optimizada para celular y computadora, sin perder la identidad original. La anterior prometía lo que no existe: testimonios inventados, descargas de tiendas, recordatorios de medicación e historia clínica en PDF. Además pesaba más de 10 MB en imágenes y se desbordaba en 768 px.

## Alcance
- Landing nueva: qué hace la app para cada rol, con pantallas reales; la demostración; quién era Justina; la ley; preguntas frecuentes; y el equipo.
- `/download` explica cómo instalar la app desde el navegador (manifiesto web), que es lo que existe. El botón aparece solo si el navegador lo permite.
- Salen el chatbot (decisión 7 de STATUS: lo reemplazan las preguntas frecuentes), el newsletter y el carrusel, con sus dependencias.
- Cada página se descarga al abrirla.
- **No incluye:** el manual de usuario (T-075) · uso sin conexión, para no guardar datos médicos en el dispositivo · el video nuevo (T-064).

## Criterios de aceptación
- [x] Sin desborde horizontal en 320, 375, 768, 1024 y 1440 px, y con todas las imágenes: `e2e/tests/landing.spec.js`.
- [x] Sin fallas de accesibilidad de axe en `/` y `/download`, en 375 y 1280 px (corrida a mano).
- [x] Cada texto describe algo que la app hace hoy.
- [x] El video de YouTube se carga solo al pedirlo.
- [x] `verify.sh` y `e2e.sh` pasan.

## Notas de implementación
- El JavaScript inicial pasó de 547 kB (lo que anotaba el backlog) a unos 240 kB.
- Los navegadores ofrecen instalar solo con HTTPS o en `localhost`.
- Sin verificar: la instalación en un celular real y la reproducción del video (YouTube está bloqueado en la nube).
- `FooterLanding.test.jsx`: el caso que buscaba el aviso «Próximamente» ahora comprueba que el newsletter no está.
- Las fechas de las pantallas son las del día en que se sacaron.

## Resultado
- PR: [#NN](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/NN)
