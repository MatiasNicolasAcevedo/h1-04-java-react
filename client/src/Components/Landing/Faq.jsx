import { FiChevronDown } from "react-icons/fi";
import ExternalLink from "./ExternalLink";
import { LAW_EXPLAINED, REPOSITORY } from "./links";

const QUESTIONS = [
  {
    question: "¿Puedo usarla con pacientes reales?",
    answer:
      "Todavía no. Es un proyecto que nació en una hackatón y se muestra con personas de ejemplo. No reemplaza una consulta médica: ante una urgencia, en la Argentina llamá al 107.",
  },
  {
    question: "¿Cómo consigo una cuenta?",
    answer:
      "Las cuentas de pacientes y profesionales las crea la administración. Para probarla en tu computadora, el repositorio explica cómo levantarla y qué cuentas de ejemplo trae.",
    link: { href: `${REPOSITORY}#readme`, label: "Ver cómo probarla" },
  },
  {
    question: "¿Tengo que instalar algo?",
    answer:
      "No. Funciona en el navegador del celular, la tablet o la computadora. Si preferís abrirla con su propio ícono, podés instalarla desde ahí.",
  },
  {
    question: "¿Qué cambió con la Ley Justina?",
    answer:
      "Que ya no hace falta la autorización de la familia para donar: vale la voluntad de cada persona mayor de 18 años, que es donante si no dejó asentado lo contrario.",
    link: { href: LAW_EXPLAINED, label: "Leer más sobre la ley" },
  },
  {
    question: "¿Con qué está hecha?",
    answer: "React y Tailwind en las pantallas, Java con Spring Boot en el servidor y PostgreSQL para los datos.",
    link: { href: REPOSITORY, label: "Ver el código" },
  },
];

const Faq = () => (
  <section id='preguntas' className='scroll-mt-16 bg-white'>
    <div className='mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20'>
      <h2 className='font-display text-3xl font-bold leading-tight text-landing-violet sm:text-4xl'>
        Preguntas frecuentes
      </h2>
      <div className='mt-6 divide-y divide-gray-200 border-y border-gray-200'>
        {QUESTIONS.map(({ question, answer, link }) => (
          <details key={question} className='group'>
            <summary className='flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold text-gray-800 hover:text-landing-violet [&::-webkit-details-marker]:hidden'>
              {question}
              <FiChevronDown aria-hidden='true' className='shrink-0 transition-transform group-open:rotate-180' />
            </summary>
            <div className='pb-5 text-gray-700'>
              <p>{answer}</p>
              {link && (
                <ExternalLink href={link.href} className='mt-1'>
                  {link.label}
                </ExternalLink>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default Faq;
