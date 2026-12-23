import PropTypes from "prop-types";

// Long texts wrap, and the line breaks the doctor wrote are kept
const RecordCard = ({ title, children }) => (
  <article className='mb-4 whitespace-pre-line break-words rounded-[10px] border border-gray-200 bg-white p-5 text-gray-700 shadow-sm'>
    {title && <h4 className='mb-1 font-semibold text-gray-800'>{title}</h4>}
    {children}
  </article>
);

RecordCard.propTypes = {
  title: PropTypes.string,
  children: PropTypes.node,
};

export default RecordCard;
