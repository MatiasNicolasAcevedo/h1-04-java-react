import PropTypes from "prop-types";

const FieldError = ({ message }) => (message ? <p className='mt-1 text-sm font-medium text-red-700'>{message}</p> : null);

FieldError.propTypes = {
  message: PropTypes.string,
};

export default FieldError;
