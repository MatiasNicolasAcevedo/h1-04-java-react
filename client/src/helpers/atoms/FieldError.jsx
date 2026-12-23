import PropTypes from "prop-types";

const FieldError = ({ message }) => (message ? <p className='text-red-500'>{message}</p> : null);

FieldError.propTypes = {
  message: PropTypes.string,
};

export default FieldError;
