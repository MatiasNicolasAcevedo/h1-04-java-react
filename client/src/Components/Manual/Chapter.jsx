import PropTypes from "prop-types";
import { FiInfo } from "react-icons/fi";
import RichText from "./RichText";
import Screenshot from "./Screenshot";

const Chapter = ({ chapter: { id, title, text, steps = [], notes = [], shot } }) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className='scroll-mt-20 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm md:p-8 print:break-inside-avoid print:border-0 print:p-0 print:shadow-none'
  >
    <h2 id={`${id}-title`} className='text-xl font-semibold text-gray-800'>
      {title}
    </h2>
    {text && (
      <p className='mt-2 text-gray-700'>
        <RichText>{text}</RichText>
      </p>
    )}
    {steps.length > 0 && (
      <ol className='mt-4 flex flex-col gap-3'>
        {steps.map((step, index) => (
          <li key={step} className='flex gap-3 text-gray-700'>
            <span
              aria-hidden='true'
              className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-dark'
            >
              {index + 1}
            </span>
            <span className='pt-0.5'>
              <RichText>{step}</RichText>
            </span>
          </li>
        ))}
      </ol>
    )}
    {notes.length > 0 && (
      <ul className='mt-4 flex flex-col gap-2 rounded-[10px] bg-[#EA526F14] p-4 text-gray-700'>
        {notes.map((note) => (
          <li key={note} className='flex gap-3'>
            <FiInfo className='mt-1 h-4 w-4 shrink-0 text-[#A82440]' aria-hidden='true' />
            <span>
              <RichText>{note}</RichText>
            </span>
          </li>
        ))}
      </ul>
    )}
    {shot && <Screenshot {...shot} />}
  </section>
);

Chapter.propTypes = {
  chapter: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    text: PropTypes.string,
    steps: PropTypes.arrayOf(PropTypes.string),
    notes: PropTypes.arrayOf(PropTypes.string),
    shot: PropTypes.shape({ name: PropTypes.string.isRequired, alt: PropTypes.string.isRequired }),
  }).isRequired,
};

export default Chapter;
