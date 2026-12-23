import PropTypes from "prop-types";
import { FIELD_STYLE, LABEL_STYLE } from "./fieldStyle";

const SelectComponent = ({ name, label, value, onChange, disabled, children }) => (
  <div>
    <label htmlFor={name} className={LABEL_STYLE}>
      {label}
    </label>
    <select
      id={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={FIELD_STYLE}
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
