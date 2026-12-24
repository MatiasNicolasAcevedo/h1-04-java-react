import { Link, useParams } from "react-router-dom";
import { FiBriefcase, FiChevronRight, FiHeart, FiUsers } from "react-icons/fi";
import Error404 from "../Error404/Error404";
import Chapter from "./Chapter";
import ManualFrame from "./ManualFrame";
import { basics, guides, intro, questions } from "./content";

// The color of each guide, from the areas of the app (docs/DESIGN.md)
const LOOKS = {
  paciente: { icon: FiHeart, style: "bg-[#EA526F26] text-[#A82440]" },
  doctor: { icon: FiBriefcase, style: "bg-[#03A8AB26] text-[#0B6668]" },
  administrador: { icon: FiUsers, style: "bg-[#8163B026] text-[#5C4282]" },
};

const Cover = () => (
  <ManualFrame title={intro.title}>
    <div className='mx-auto max-w-3xl'>
      <h1 className='font-display text-4xl font-bold leading-tight text-landing-violet'>{intro.title}</h1>
      <p className='mt-3 text-lg text-gray-700'>{intro.text}</p>
      <ul className='mt-6 grid gap-4 md:grid-cols-3 print:hidden'>
        {guides.map(({ slug, name, summary }) => {
          const { icon: Icon, style } = LOOKS[slug];
          return (
            <li key={slug}>
              <Link
                to={`/manual/${slug}`}
                className='flex h-full items-center gap-4 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-brand md:flex-col md:items-start'
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${style}`}>
                  <Icon className='h-6 w-6' aria-hidden='true' />
                </span>
                <span className='flex-1'>
                  <span className='block text-lg font-semibold text-gray-800'>{name}</span>
                  <span className='mt-1 block text-gray-600'>{summary}</span>
                </span>
                <FiChevronRight className='h-5 w-5 shrink-0 text-brand md:hidden' aria-hidden='true' />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className='mt-8 flex flex-col gap-6'>
        {basics.map((chapter) => (
          <Chapter key={chapter.id} chapter={chapter} />
        ))}
        <section
          id='preguntas-frecuentes'
          aria-labelledby='questions'
          className='scroll-mt-24 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm md:p-8 print:border-0 print:p-0 print:shadow-none'
        >
          <h2 id='questions' className='text-xl font-semibold text-gray-800'>
            Preguntas frecuentes
          </h2>
          <dl className='mt-2 divide-y divide-gray-200'>
            {questions.map(({ question, answer }) => (
              <div key={question} className='break-inside-avoid py-4'>
                <dt className='font-semibold text-gray-800'>{question}</dt>
                <dd className='mt-1 text-gray-700'>{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  </ManualFrame>
);

const Manual = () => {
  const { guide: slug } = useParams();
  if (!slug) return <Cover />;

  const guide = guides.find((one) => one.slug === slug);
  if (!guide) return <Error404 />;

  const { name, summary, chapters } = guide;
  return (
    <ManualFrame title={`Manual: ${name}`}>
      <h1 className='font-display text-4xl font-bold leading-tight text-landing-violet'>{name}</h1>
      <p className='mb-6 mt-2 text-lg text-gray-700'>{summary}</p>
      <div className='lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10 print:block'>
        <nav
          aria-label='En esta página'
          className='mb-6 self-start rounded-[10px] border border-gray-200 bg-white p-3 shadow-sm lg:sticky lg:top-24 print:hidden'
        >
          <ul>
            {chapters.map(({ id, title }) => (
              <li key={id}>
                <Link to={`#${id}`} className='flex min-h-10 items-center rounded-[10px] px-3 py-2 font-medium text-gray-700 hover:bg-brand-soft hover:text-brand-dark'>
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className='flex min-w-0 flex-col gap-6'>
          {chapters.map((chapter) => (
            <Chapter key={chapter.id} chapter={chapter} />
          ))}
        </div>
      </div>
    </ManualFrame>
  );
};

export default Manual;
