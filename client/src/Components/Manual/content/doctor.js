const doctor = {
  slug: "doctor",
  role: "DOCTOR",
  name: "Doctor",
  summary: "Mirá tu agenda, atendé la consulta, recetá y completá la ficha de tus pacientes.",
  chapters: [
    {
      id: "agenda",
      title: "Mirar tu agenda",
      text: "Al entrar ves tus turnos de hoy. Los días con turnos tienen un punto.",
      steps: [
        "Tocá un día para ver sus turnos, o las flechas para cambiar de semana. **Volver a hoy** te trae de vuelta.",
        "Tocá un turno para preparar la consulta.",
      ],
      notes: ["**Pendiente** es un turno por venir, **Atendido** uno ya cerrado y **Sin atender** uno que pasó sin que nadie lo cerrara: todavía podés atenderlo o cambiarle la fecha."],
      screens: ["/doctorPatient"],
      shot: { name: "doctor-agenda", alt: "Agenda semanal del doctor, con los turnos del día" },
    },
    {
      id: "reagendar",
      title: "Cambiar la fecha de un turno",
      steps: [
        "Tocá el turno en la agenda y después **Reagendar**.",
        "Elegí el día y la hora entre los que están libres.",
        "Tocá **Confirmar el cambio**.",
      ],
      notes: ["Avisale al paciente: Justina todavía no manda avisos."],
      shot: { name: "doctor-reschedule", alt: "Cambio de fecha de un turno, con el calendario del doctor" },
    },
    {
      id: "consulta",
      title: "Atender una consulta",
      steps: [
        "Tocá el turno en la agenda. En **Pre-Consulta** ves el motivo y sus tratamientos activos, y podés repasar la **Historia clínica**.",
        "Tocá **Iniciar consulta**. Se puede desde el día del turno, no antes.",
        "Desde la consulta podés abrir la historia clínica, el tratamiento, los estudios y la medicación del paciente. Al volver, lo que escribiste sigue ahí.",
        "Escribí las **Notas de la consulta**, o tocá **Dictar las notas** y hablá. Para terminar, tocá el mismo botón y esperá a que aparezca el texto. Revisalo siempre: puede entender mal una palabra o un número.",
        "Tocá **Finalizar consulta** para ir al cierre. Todavía no se guarda nada.",
      ],
      notes: [
        "Para pasarlo a texto, el audio se envía a un servicio externo: el aviso debajo del botón dice a cuál. No digas el nombre ni el documento del paciente.",
        "Si el botón para dictar no aparece, probá con Chrome o Edge. Si tampoco aparece ahí, avisale a quien instaló Justina.",
      ],
      screens: ["/previous-consultation", "/consultation"],
      shot: { name: "doctor-consultation", alt: "Consulta en curso, con los accesos a la ficha y las notas" },
    },
    {
      id: "cierre",
      title: "Cerrar la consulta",
      text: "En **Cierre de la consulta** ves el resumen de tus notas y lo que falta hacer.",
      steps: [
        "Para el próximo control, tocá **Agendar turno**, elegí tipo, día y hora, y tocá **Agendar**.",
        "Para indicar un medicamento, tocá **Agregar receta**.",
        "Tocá **Guardar notas y terminar**. Las notas pasan a la historia clínica y el turno queda como **Atendido**.",
      ],
      notes: [
        "El paciente puede leer las notas en su historia clínica: escribilas pensando en eso.",
        "Si no escribiste notas, el último botón dice **Terminar**.",
        "Las notas se guardan recién en el último paso. Si recargás la página antes, se pierden.",
      ],
      screens: ["/query-completion", "/doctorCalendar"],
      shot: { name: "doctor-closing", alt: "Cierre de la consulta, con el resumen y los botones para agendar y recetar" },
    },
    {
      id: "receta",
      title: "Hacer una receta",
      steps: [
        "En el cierre de la consulta, tocá **Agregar receta**.",
        "Elegí el **Medicamento** y completá **Dosis**, **Frecuencia** y **Duración**.",
        "En **Tratamiento**, elegí uno del paciente o **Nuevo tratamiento**.",
        "Tocá **Revisar receta**, leé los datos y tocá **Firmar**.",
      ],
      notes: ["El paciente la ve en **Medicación** apenas la firmás."],
      screens: ["/doctorRecipe", "/doctorRecipeRegister"],
      shot: { name: "doctor-prescription", alt: "Receta médica, con el medicamento, la dosis y el tratamiento" },
    },
    {
      id: "ficha",
      title: "Consultar la ficha de un paciente",
      text: "En **Pacientes** están quienes tienen o tuvieron un turno con vos.",
      steps: [
        "Buscá por nombre y tocá al paciente.",
        "Entrá a **Historia clínica**, **Tratamiento**, **Estudios** o **Medicación**.",
      ],
      screens: ["/patientLists", "/patientRecord", "/medicalHistory", "/treatmentFollowUp", "/patientMedication"],
      shot: { name: "doctor-record", alt: "Ficha del paciente, con los accesos a cada parte" },
    },
    {
      id: "estudios",
      title: "Cargar y corregir estudios",
      steps: [
        "En la ficha del paciente, entrá a **Estudios** y tocá **Cargar estudio**.",
        "Elegí el archivo: PDF, PNG o JPG, de hasta 10 MB.",
        "Completá el nombre, la fecha y el tipo, y tocá **Guardar estudio**.",
        "Si te equivocaste, usá **Corregir** para cambiar los datos o **Quitar** para sacarlo de la ficha.",
      ],
      notes: ["Quitar un estudio no lo borra: se recupera desde **Ver estudios quitados**. Mientras está quitado, nadie puede descargarlo."],
      screens: ["/patientStudy"],
      shot: { name: "doctor-studies", alt: "Estudios de un paciente, con los botones para descargar, corregir y quitar" },
    },
    {
      id: "ajustes",
      title: "Revisar tus datos",
      text: "En **Ajustes** están tu documento y tus datos de contacto. Para corregirlos, pedíselo a quien administra Justina.",
      screens: ["/doctorConfiguration"],
    },
  ],
};

export default doctor;
