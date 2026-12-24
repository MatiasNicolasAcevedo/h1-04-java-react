import PropTypes from "prop-types";

// The texts of the manual mark with **...** what is written on the screen
const RichText = ({ children }) =>
  children.split("**").map((part, index) =>
    index % 2 ? (
      <strong key={index} className='font-semibold text-gray-900'>
        {part}
      </strong>
    ) : (
      part
    )
  );

RichText.propTypes = {
  children: PropTypes.string.isRequired,
};

export default RichText;
