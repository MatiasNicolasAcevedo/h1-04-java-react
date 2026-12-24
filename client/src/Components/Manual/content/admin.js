const admin = {
  slug: "administrador",
  role: "ADMIN",
  name: "Administrador",
  summary: "Creá las cuentas de pacientes y médicos, y mirá la agenda de toda la institución.",
  chapters: [
    {
      id: "agenda",
      title: "Mirar la agenda de todos",
      text: "**Turnos** muestra los turnos de todos los médicos. Es solo para consultar.",
      steps: [
        "Elegí un **Médico** para ver solo los suyos, o dejá **Todos**.",
        "Tocá un día, o cambiá de semana con las flechas.",
      ],
      notes: ["Los turnos los piden y cancelan los pacientes; los doctores también pueden agendarlos y cambiarles la fecha."],
      screens: ["/admin"],
      shot: { name: "admin-agenda", alt: "Agenda de la institución, con el filtro por médico" },
    },
    {
      id: "buscar-personas",
      title: "Buscar a una persona",
      steps: [
        "Entrá a **Pacientes** o a **Médicos**.",
        "Escribí el nombre, el documento o el correo. La lista se filtra mientras escribís.",
      ],
      notes: ["Todavía no se pueden editar ni desactivar cuentas desde la app. Si alguien olvidó su contraseña o tiene un dato mal, pedí el cambio a quien instaló Justina: se hace desde la API."],
      screens: ["/adminPatients"],
      shot: { name: "admin-patients", alt: "Lista de pacientes, con el buscador" },
    },
    {
      id: "agregar-paciente",
      title: "Agregar un paciente",
      steps: [
        "En **Pacientes**, tocá **Agregar paciente**.",
        "Completá los datos y la **Obra social**. El teléfono es opcional.",
        "Tocá **Guardar**. La contraseña se envía a su correo electrónico.",
      ],
      notes: [
        "Pedile que te confirme que le llegó el correo: Justina no avisa si el envío falla.",
        "Cada correo y cada documento sirven para una sola cuenta, aunque sea de otro rol.",
      ],
      shot: { name: "admin-add-patient", alt: "Formulario para agregar un paciente" },
    },
    {
      id: "agregar-medico",
      title: "Agregar un médico",
      steps: [
        "En **Médicos**, tocá **Agregar médico**.",
        "Completá sus datos, la **Especialidad** y la **Matrícula**, de 5 a 8 letras o números.",
        "Marcá sus **Días de atención**: los pacientes solo pueden pedirle turnos esos días.",
        "Tocá **Guardar**. La contraseña se envía a su correo electrónico.",
      ],
      screens: ["/adminDoctors"],
      shot: { name: "admin-add-doctor", alt: "Formulario para agregar un médico, con sus días de atención" },
    },
    {
      id: "trasplante",
      title: "Documentos de trasplante cruzado",
      text: "**Trasplante** reúne el consentimiento para completar, el texto de la Ley Justina y una infografía para las familias. Cada documento se abre en otra pestaña, para descargarlo o compartirlo.",
      screens: ["/adminTransplant"],
      shot: { name: "admin-transplant", alt: "Documentos sobre el trasplante cruzado" },
    },
    {
      id: "ajustes",
      title: "Revisar tus datos",
      text: "En **Ajustes** están los datos de tu cuenta. Todavía no se pueden cambiar desde la app.",
      screens: ["/adminSettings"],
    },
  ],
};

export default admin;
