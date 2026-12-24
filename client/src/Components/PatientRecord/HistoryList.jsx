import PropTypes from "prop-types";
import RecordCard from "./RecordCard";

const HistoryList = ({ history, emptyMessage }) =>
  history.length > 0 ? (
    <>
      {history.map((entry, index) => (
        <RecordCard key={index}>
          <p>{entry}</p>
        </RecordCard>
      ))}
      <p className='mt-1 text-sm text-gray-600'>Las entradas se guardan sin fecha ni autor.</p>
    </>
  ) : (
    <p>{emptyMessage}</p>
  );

HistoryList.propTypes = {
  history: PropTypes.arrayOf(PropTypes.string).isRequired,
  emptyMessage: PropTypes.string.isRequired,
};

export default HistoryList;
