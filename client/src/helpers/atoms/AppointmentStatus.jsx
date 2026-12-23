import PropTypes from "prop-types";
import { today } from "../../utils/dates";

const looks = {
  attended: { label: "Atendido", style: "bg-emerald-100 text-emerald-800" },
  pending: { label: "Pendiente", style: "bg-blue-100 text-blue-800" },
  missed: { label: "Sin atender", style: "bg-amber-100 text-amber-900" },
};

const AppointmentStatus = ({ status, date }) => {
  const look = looks[status === "ATTENDED" ? "attended" : date < today() ? "missed" : "pending"];
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${look.style}`}>
      {look.label}
    </span>
  );
};

AppointmentStatus.propTypes = {
  status: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
};

export default AppointmentStatus;
