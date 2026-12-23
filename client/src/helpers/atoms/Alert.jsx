import PropTypes from "prop-types";
import { FiAlertTriangle, FiCheckCircle, FiInfo, FiXCircle } from "react-icons/fi";

const TYPES = {
  default: { icon: FiInfo, style: "border-blue-300 bg-blue-50 text-blue-900" },
  info: { icon: FiAlertTriangle, style: "border-amber-300 bg-amber-50 text-amber-900" },
  success: { icon: FiCheckCircle, style: "border-emerald-300 bg-emerald-50 text-emerald-900" },
  error: { icon: FiXCircle, style: "border-red-300 bg-red-50 text-red-800" },
};

const Alert = ({ type = "default", message }) => {
  const { icon: Icon, style } = TYPES[type];
  return (
    <div role='alert' className={`flex items-start gap-3 rounded-[10px] border p-4 text-sm font-medium ${style}`}>
      <Icon className='mt-0.5 h-5 w-5 shrink-0' aria-hidden='true' />
      <span>{message}</span>
    </div>
  );
};

Alert.propTypes = {
  type: PropTypes.oneOf(["default", "info", "success", "error"]),
  message: PropTypes.string.isRequired,
};

export default Alert;
