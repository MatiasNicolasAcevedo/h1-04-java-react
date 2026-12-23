import PropTypes from "prop-types";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useState } from "react";
import { FIELD_STYLE, LABEL_STYLE } from "./fieldStyle";

const InputComponent = ({ name, label, type = "text", disabled, value, onChange }) => {
  const [togglePasswordVisibility, setTogglePasswordVisibility] = useState(false);
  const typeComputed = type === "password" && togglePasswordVisibility ? "text" : type;

  const handleToggleVisibility = () => {
    setTogglePasswordVisibility(!togglePasswordVisibility);
  };

  return (
    <div className='w-full'>
      <TextTitle name={name} label={label} />
      <div className='input__wrapper relative'>
        <input
          id={name}
          type={typeComputed}
          disabled={disabled}
          className={`${FIELD_STYLE} ${type === "password" ? "pr-12" : ""}`}
          value={value}
          onChange={onChange}
        />
        
        {type === "password" && (
          <button
            type='button'
            disabled={disabled}
            aria-label={togglePasswordVisibility ? "Ocultar lo escrito" : "Ver lo escrito"}
            className='absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-[10px] text-gray-600 hover:text-gray-800'
            onClick={handleToggleVisibility}
          >
            {togglePasswordVisibility ? (
              <FiEye className='w-5 h-5' aria-hidden='true' />
            ) : (
              <FiEyeOff className='w-5 h-5' aria-hidden='true' />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

InputComponent.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string,
  type: PropTypes.string,
  disabled: PropTypes.bool,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

const TextTitle = ({ name, label }) => (
  <label htmlFor={name} className={LABEL_STYLE}>
    {label}
  </label>
);

TextTitle.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};

export default InputComponent;
