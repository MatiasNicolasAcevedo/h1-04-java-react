import PropTypes from "prop-types";
import { FiBriefcase, FiCalendar, FiRepeat, FiSettings, FiUsers } from "react-icons/fi";
import AppLayout from "./AppLayout";

const SECTIONS = [
  { label: "Turnos", icon: FiCalendar, to: "/admin" },
  { label: "Pacientes", icon: FiUsers, to: "/adminPatients" },
  { label: "Médicos", icon: FiBriefcase, to: "/adminDoctors" },
  { label: "Trasplante", icon: FiRepeat, to: "/adminTransplant" },
  { label: "Ajustes", icon: FiSettings, to: "/adminSettings" },
];

const AdminLayout = ({ children }) => <AppLayout sections={SECTIONS}>{children}</AppLayout>;

AdminLayout.propTypes = {
  children: PropTypes.node,
};

export default AdminLayout;
