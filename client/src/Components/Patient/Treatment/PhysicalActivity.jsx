import bridge from "../../../Assets/Imgs/imgExercise.png";
import SamplePlan from "./SamplePlan";

const exercises = [
  {
    name: "Puente de glúteos con core bag",
    summary: "3 series de 15 · pausa de 1 minuto",
    details: "Boca arriba, con los pies apoyados en el piso y la bolsa sobre la pelvis, elevá la cadera.",
    image: bridge,
  },
  {
    name: "Peso muerto rumano",
    summary: "3 series de 15 · pausa de 1 minuto",
    details: "Con las rodillas apenas flexionadas, bajá el peso llevando la cadera hacia atrás y con la espalda recta.",
  },
  {
    name: "Press plano con mancuernas",
    summary: "3 series de 12 · pausa de 1 minuto",
    details: "Boca arriba en un banco, subí las mancuernas hasta estirar los brazos y bajalas despacio.",
  },
  {
    name: "Remo con polea",
    summary: "3 series de 12 · pausa de 1 minuto",
    details: "Con la espalda recta, llevá la polea hacia el cuerpo y volvé despacio.",
  },
];

const PhysicalActivity = () => <SamplePlan title='Actividad física' heading='Lunes' items={exercises} />;

export default PhysicalActivity;
