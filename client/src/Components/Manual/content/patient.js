// `screens` are the routes whose «Ayuda» opens the chapter
const patient = {
  slug: "paciente",
  role: "PATIENT",
  name: "Paciente",
  summary: "Pedí turnos y mirá tu tratamiento, tus estudios y tu historia clínica.",
  chapters: [
    {
      id: "inicio",
      title: "Tu pantalla de inicio",
      text: "Al entrar ves tu próximo turno y los accesos a tu tratamiento.",
      steps: [
        "En **Tu próximo turno**, tocá la tarjeta para ver todos tus turnos.",
        "En **Tu tratamiento**, entrá a **Medicación** o a **Estudios**.",
      ],
      screens: ["/patient"],
      shot: { name: "patient-home", alt: "Inicio del paciente, con su próximo turno y los accesos a su tratamiento" },
    },
    {
      id: "pedir-un-turno",
      title: "Pedir un turno",
      steps: [
        "Entrá a **Turnos** y tocá **Agendar turno**.",
        "Elegí la **Especialidad**, el **Profesional** y el **Tipo de turno**.",
        "Elegí el día en el calendario. Solo se pueden tocar los días con horarios libres.",
        "Elegí la hora y tocá **Confirmar turno**.",
      ],
      notes: [
        "Podés pedir turnos hasta un año para adelante.",
        "Si alguien reservó ese horario un momento antes, Justina te avisa para que elijas otro.",
      ],
      screens: ["/new-turn"],
      shot: { name: "patient-new-appointment", alt: "Pedido de un turno, con el calendario y los horarios libres" },
    },
    {
      id: "ver-o-cancelar-turnos",
      title: "Ver o cancelar tus turnos",
      text: "En **Turnos** hay un calendario con tus días marcados. Al tocar un turno se abre **Mis turnos**, con los próximos y los anteriores.",
      steps: [
        "En **Mis turnos**, buscá el turno en la lista de **Próximos**.",
        "Tocá **Cancelar turno** y después **Confirmar**.",
      ],
      notes: ["Para cambiar la fecha, cancelá el turno y pedí otro. Tu doctor también puede cambiarla."],
      screens: ["/turn-calendar", "/view-turn"],
      shot: { name: "patient-appointments", alt: "Lista de turnos del paciente, con el botón para cancelar" },
    },
    {
      id: "tratamiento-y-medicacion",
      title: "Seguir tu tratamiento y tu medicación",
      text: "Entrá a **Tratamiento** en el menú. Es lo que cargaron tus doctores: desde acá no se cambia.",
      steps: [
        "**Tratamiento** muestra qué te indicaron en cada uno.",
        "**Medicación** muestra cada remedio con su dosis, cada cuánto tomarlo y las indicaciones.",
      ],
      notes: ["Si algo no coincide con lo que te dijeron en la consulta, preguntale a tu doctor antes de cambiar la medicación."],
      screens: ["/treatments", "/treatment-treatment", "/treatment-medication"],
      shot: { name: "patient-medication", alt: "Medicación del paciente, con la dosis y la frecuencia de cada remedio" },
    },
    {
      id: "estudios",
      title: "Descargar tus estudios",
      steps: [
        "Entrá a **Tratamiento** y después a **Estudios**.",
        "Buscá el estudio por su nombre y su fecha, y tocá **Descargar**.",
      ],
      notes: ["Los estudios los carga tu doctor. Si falta uno, pedíselo."],
      screens: ["/treatment-studies"],
      shot: { name: "patient-studies", alt: "Estudios del paciente, con el botón para descargar cada uno" },
    },
    {
      id: "historia-clinica",
      title: "Leer tu historia clínica",
      text: "Son las notas que tus doctores escribieron en cada consulta.",
      steps: ["Entrá a **Tratamiento** y después a **Historia clínica**."],
      notes: ["Si algo no se entiende, anotalo y preguntalo en la próxima consulta."],
      screens: ["/treatment-history"],
      shot: { name: "patient-history", alt: "Historia clínica del paciente, con las notas de sus consultas" },
    },
    {
      id: "urgencia",
      title: "Si tenés una urgencia",
      steps: [
        "Tocá **Urgencia**, el corazón del menú.",
        "Tocá **Llamar al 107**, el número de emergencias médicas de Argentina.",
      ],
      notes: ["La llamada la hace tu teléfono. Justina no llama por vos ni le avisa a tu médico."],
      shot: { name: "patient-urgency", alt: "Aviso de urgencia, con el botón para llamar al 107" },
    },
    {
      id: "ajustes",
      title: "Revisar tus datos",
      text: "En **Ajustes** están tu documento, tu correo, tu teléfono y tu domicilio. Si algo está mal, pedile a quien administra Justina que lo corrija: desde la app todavía no se puede cambiar.",
      screens: ["/profile-configuration"],
    },
  ],
};

export default patient;
