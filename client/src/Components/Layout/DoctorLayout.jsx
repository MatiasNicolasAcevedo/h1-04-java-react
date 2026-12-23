import PropTypes from "prop-types";
import { FiCalendar, FiRepeat, FiSettings, FiUsers } from "react-icons/fi";
import AppLayout from "./AppLayout";

const SECTIONS = [
  {
    label: "Turnos",
    icon: FiCalendar,
    to: "/doctorPatient",
    paths: [
      "/previous-consultation",
      "/consultation",
      "/query-completion",
      "/doctorCalendar",
      "/doctorRecipe",
      "/doctorRecipeRegister",
    ],
  },
  {
    label: "Pacientes",
    icon: FiUsers,
    to: "/patientLists",
    paths: ["/patientRecord", "/medicalHistory", "/treatmentFollowUp", "/patientStudy", "/patientMedication"],
  },
  {
    label: "Trasplante",
    icon: FiRepeat,
    to: "/transplantHome",
    paths: ["/transplantProfile", "/transplantMedicalData", "/transplantSearch"],
  },
  { label: "Ajustes", icon: FiSettings, to: "/doctorConfiguration" },
];

const DoctorLayout = ({ children }) => <AppLayout sections={SECTIONS}>{children}</AppLayout>;

DoctorLayout.propTypes = {
  children: PropTypes.node,
};

export default DoctorLayout;
