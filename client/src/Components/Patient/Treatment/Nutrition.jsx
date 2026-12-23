import SamplePlan from "./SamplePlan";

const breakfast = [
  {
    name: "Café con leche",
    summary: "150 ml · 117 kcal",
    details: "Dos cucharadas de café tostado, no torrado, con leche descremada y una de azúcar.",
  },
  {
    name: "Tostadas integrales",
    summary: "2 rebanadas de 20 g · 102 kcal",
    details: "De pan integral, sin manteca.",
  },
  {
    name: "Mermelada light",
    summary: "2 cucharaditas de 5 g · 50 kcal",
    details: "Procesá los gajos de mandarina sin semillas con jugo de limón, cociná a fuego bajo y guardá en la heladera hasta una semana.",
  },
  {
    name: "Jugo natural de naranja",
    summary: "250 ml · 119 kcal",
    details: "Recién exprimido y sin azúcar agregada.",
  },
];

const Nutrition = () => <SamplePlan title='Nutrición' heading='Desayuno' items={breakfast} />;

export default Nutrition;
