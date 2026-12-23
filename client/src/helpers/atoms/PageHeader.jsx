import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { FiChevronLeft } from "react-icons/fi";

// Title of a page, with the button to go back
const PageHeader = ({ text }) => {
  const navigate = useNavigate();

  return (
    <div className='flex items-center gap-2 mb-6'>
      <button
        type='button'
        onClick={() => navigate(-1)}
        aria-label='Volver'
        className='-ml-2 flex items-center justify-center w-10 h-10 shrink-0 rounded-full text-brand hover:bg-brand-soft'
      >
        <FiChevronLeft className='w-7 h-7' aria-hidden='true' />
      </button>
      <h1 className='text-xl font-semibold text-gray-800'>{text}</h1>
    </div>
  );
};

PageHeader.propTypes = {
  text: PropTypes.string.isRequired,
};

export default PageHeader;
