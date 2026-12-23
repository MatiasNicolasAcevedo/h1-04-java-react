import { useState } from "react";
import PropTypes from "prop-types";
import { FiActivity, FiCalendar, FiHome, FiSettings } from "react-icons/fi";
import urgency from "../../Assets/Imgs/buttonFooter.png";
import AppLayout from "./AppLayout";
import UrgencyDialog from "./UrgencyDialog";

// The heart of the logo, as in the original design
const UrgencyIcon = () => <img src={urgency} alt='' className='w-7 -mx-1 h-auto shrink-0' />;

const HOME = { label: "Inicio", icon: FiHome, to: "/patient" };
const TREATMENT = {
  label: "Tratamiento",
  icon: FiActivity,
  to: "/treatments",
  paths: [
    "/treatment-treatment",
    "/treatment-clinical-history",
    "/treatment-studies",
    "/treatment-medication",
    "/treatment-physical-activity",
    "/treatment-nutrition",
  ],
};
const APPOINTMENTS = {
  label: "Turnos",
  icon: FiCalendar,
  to: "/turn-calendar",
  paths: ["/new-turn", "/view-turn"],
};
const SETTINGS = { label: "Ajustes", icon: FiSettings, to: "/profile-configuration" };

const PatientLayout = ({ children }) => {
  const [urgencyOpen, setUrgencyOpen] = useState(false);
  const urgencySection = { label: "Urgencia", icon: UrgencyIcon, onClick: () => setUrgencyOpen(true) };

  return (
    <>
      <AppLayout sections={[HOME, TREATMENT, urgencySection, APPOINTMENTS, SETTINGS]}>{children}</AppLayout>
      {urgencyOpen && <UrgencyDialog onClose={() => setUrgencyOpen(false)} />}
    </>
  );
};

PatientLayout.propTypes = {
  children: PropTypes.node,
};

export default PatientLayout;
