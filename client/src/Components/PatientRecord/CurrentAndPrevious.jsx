import PropTypes from "prop-types";

// What the patient has now and, below, what they had before
const CurrentAndPrevious = ({ items, currentTitle, previousTitle, emptyMessage, renderItem }) => {
  const current = items.filter(({ active }) => active !== false);
  const previous = items.filter(({ active }) => active === false);

  return (
    <>
      <h3 className='mb-3 font-semibold text-gray-800'>{currentTitle}</h3>
      {current.length > 0 ? current.map(renderItem) : <p className='mb-5'>{emptyMessage}</p>}
      {previous.length > 0 && (
        <>
          <h3 className='mb-3 font-semibold text-gray-800'>{previousTitle}</h3>
          {previous.map(renderItem)}
        </>
      )}
    </>
  );
};

CurrentAndPrevious.propTypes = {
  items: PropTypes.array.isRequired,
  currentTitle: PropTypes.string.isRequired,
  previousTitle: PropTypes.string.isRequired,
  emptyMessage: PropTypes.string.isRequired,
  renderItem: PropTypes.func.isRequired,
};

export default CurrentAndPrevious;
