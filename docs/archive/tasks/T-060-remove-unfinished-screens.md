# T-060 · Remove the screens and shortcuts that did not work
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P2 Terminar
- Rama: `claude/project-thread-2iu6eg` (asignada por la nube) · Depende de: T-057 · Spec/ADR: —
- Revisa: 🧠 sub-agente

## Por qué
El dueño pidió eliminar lo que haya quedado inconcluso y pueda restar puntos. La app mostraba pantallas con datos inventados y accesos «Próximamente», que en una app de salud confunden.

## Alcance
- Sale del paciente: «Nutrición» y «Actividad física» (planes inventados).
- Sale del doctor: «Trasplante cruzado» (pacientes y donantes inventados) y cuatro accesos «Próximamente» de la ficha del paciente.
- Sale de Ajustes: «Notificaciones» y «Seguridad y privacidad», que no hacían nada. Del admin, el aviso sobre enviar documentos por correo.
- Se corrige «Pre-Consulta»: el motivo es el del turno, y los tratamientos activos van aparte (antes se mostraban como motivo).
- Se borran las imágenes sin uso y se achica el logo, de 1,6 MB a 160 kB.
- **No incluye:** landing, descarga y chatbot (T-070) · «Historia clínica» del paciente (T-058) · la entidad `CrossTransplant` del back (T-062).

## Criterios de aceptación
- [x] Ninguna pantalla con sesión muestra datos inventados. «Próximamente» queda solo en «Historia clínica» del paciente, hasta T-058.
- [x] El admin conserva «Trasplante», con la documentación real.
- [x] `verify.sh --client` y `e2e.sh` pasan.

## Notas de implementación
- Los tests borrados son los de las pantallas que ya no existen; ninguno se debilitó. `Reschedule.test.jsx` pasó a `PreviousConsultation.test.jsx`, con un caso nuevo para el motivo del turno.
- Lo borrado se recupera desde el commit anterior a este PR (`2f8e404`).

## Resultado
- PR: [PR #59](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/59)
