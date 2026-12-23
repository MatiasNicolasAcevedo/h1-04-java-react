import PropTypes from "prop-types";

// Long texts wrap, and the line breaks the doctor wrote are kept
const RecordCard = ({ title, children }) => (
  <article className='bg-white shadow-lg rounded-[10px] border border-gray-300 p-5 mb-5 break-words whitespace-pre-line'>
    {title && <h4 className='font-semibold mb-1'>{title}</h4>}
    {children}
  </article>
);

RecordCard.propTypes = {
  title: PropTypes.string,
  children: PropTypes.node,
};

export default RecordCard;
