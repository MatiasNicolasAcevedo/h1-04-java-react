import PropTypes from "prop-types";

const SelectComponent = ({ name, label, value, onChange, disabled, children }) => (
  <div>
    <label htmlFor={name} className='block text-sm font-medium'>
      {label}
    </label>
    <select
      id={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className='w-full border-2 border-gray-300 bg-white rounded-[10px] py-2 px-3'
    >
      <option value=''>Elegí una opción</option>
      {children}
    </select>
  </div>
);

SelectComponent.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  children: PropTypes.node,
};

export default SelectComponent;
