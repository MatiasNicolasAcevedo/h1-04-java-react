import PropTypes from "prop-types";
import { FiChevronDown } from "react-icons/fi";
import SampleDataNotice from "../../../helpers/atoms/SampleDataNotice";
import PatientHeader from "../PatientHeader/PatientHeader";

// A plan that the API does not have yet. Each item opens to show its details
const SamplePlan = ({ title, heading, items }) => (
  <section className='max-w-2xl'>
    <PatientHeader text={title} />
    <SampleDataNotice>
      Es un ejemplo de cómo se va a ver tu plan, no una indicación médica. Consultá con tu equipo antes de seguirlo.
    </SampleDataNotice>
    <h2 className='mb-3 text-lg font-semibold text-gray-800'>{heading}</h2>
    <div className='flex flex-col gap-3'>
      {items.map(({ name, summary, details, image }) => (
        <details key={name} className='group rounded-[10px] border border-gray-200 bg-white shadow-sm'>
          <summary className='flex cursor-pointer list-none items-center justify-between gap-3 rounded-[10px] p-4 [&::-webkit-details-marker]:hidden'>
            <span>
              <span className='block font-semibold text-gray-800'>{name}</span>
              <span className='text-sm text-gray-600'>{summary}</span>
            </span>
            <FiChevronDown
              className='h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180'
              aria-hidden='true'
            />
          </summary>
          <div className='px-4 pb-4 text-gray-700'>
            <p>{details}</p>
            {image && <img src={image} alt='' className='mt-4 w-full max-w-xs rounded-[10px]' />}
          </div>
        </details>
      ))}
    </div>
  </section>
);

SamplePlan.propTypes = {
  title: PropTypes.string.isRequired,
  heading: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      summary: PropTypes.string.isRequired,
      details: PropTypes.string.isRequired,
      image: PropTypes.string,
    })
  ).isRequired,
};

export default SamplePlan;
