// What everyone needs, whatever their role. In every text of the manual, **...** is the name of something on the screen
export const intro = {
  title: "Manual de Justina.io",
  text: "Justina.io reúne en un solo lugar los turnos, el tratamiento y los estudios de quienes recibieron o esperan un trasplante. Cada persona entra con su cuenta y ve solo lo que le corresponde. Elegí tu rol para ver cómo se usa, paso a paso.",
};

export const basics = [
  {
    id: "entrar",
    title: "Entrar con tu cuenta",
    text: "La cuenta la crea quien administra Justina en tu institución. La contraseña te llega por correo electrónico.",
    steps: [
      "En la página principal, tocá **Iniciar sesión**.",
      "Escribí tu **Email** y tu **Contraseña**.",
      "Tocá **Continuar**. Justina te lleva a la pantalla de tu rol.",
    ],
    notes: [
      "¿Olvidaste la contraseña? Todavía no se puede cambiar desde la app: pedile una nueva a quien administra Justina en tu institución.",
      "Si estás probando la app en tu computadora, los botones **Paciente**, **Doctor** y **Admin** completan un usuario de ejemplo.",
    ],
    shot: { name: "login", alt: "Pantalla para iniciar sesión, con el email y la contraseña" },
  },
  {
    id: "moverte",
    title: "Moverte por la app",
    text: "Las secciones son las mismas en la computadora y en el celular; cambia dónde está el menú.",
    steps: [
      "En la computadora, el menú está a la izquierda. En el celular, abajo.",
      "La sección donde estás queda marcada en celeste.",
      "La flecha **‹** junto al título vuelve a la pantalla anterior.",
      "**Ayuda** abre este manual en la parte que explica la pantalla que estás viendo, en otra pestaña. En el celular es el signo de pregunta de arriba.",
      "**Cerrar sesión** está al final del menú. En el celular es el ícono de arriba a la derecha.",
    ],
    notes: [
      "Si pasa mucho tiempo, la sesión vence y Justina te pide que entres de nuevo.",
      "En una computadora compartida, cerrá siempre la sesión al terminar.",
    ],
  },
];

export const questions = [
  {
    question: "¿Puedo tenerla como una aplicación?",
    answer: "Sí. En la página principal, entrá a «Instalar» y seguí los pasos de tu celular o tu computadora. Queda con su propio ícono y se usa con conexión a internet.",
  },
  {
    question: "¿Justina me manda avisos de los turnos?",
    answer: "Todavía no. Los cambios se ven al entrar en la app. Si un doctor cambia la fecha de un turno, tiene que avisarle al paciente.",
  },
  {
    question: "¿Quién puede ver mis datos?",
    answer: "Los doctores y quien administra Justina en tu institución. Ningún paciente ve los datos de otro.",
  },
  {
    question: "La app dice «No pudimos cargar…». ¿Qué hago?",
    answer: "Revisá tu conexión y probá de nuevo en unos minutos. Si sigue igual, avisale a quien administra Justina.",
  },
];
