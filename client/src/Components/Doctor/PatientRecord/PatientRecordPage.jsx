import PropTypes from "prop-types";
import { Navigate, useLocation } from "react-router-dom";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientData from "../../PatientRecord/PatientData";
import PatientBanner from "../PatientBanner/PatientBanner";

// What the pages of the record share: the chosen patient, and loading their data with `load(token, patientId)`.
// `load` must be the same function on every render. `children` receives what it returned and the id.
const PatientRecordPage = ({ title, load, children }) => {
  const { patient } = useLocation().state || {};

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/patientLists' replace />;

  return (
    <section>
      <DoctorHeader text={title} />
      <PatientBanner patient={patient} />
      <PatientData
        patientId={patient.id}
        load={load}
        errorMessage='No pudimos cargar los datos del paciente. Probá de nuevo en unos minutos.'
      >
        {children}
      </PatientData>
    </section>
  );
};

PatientRecordPage.propTypes = {
  title: PropTypes.string.isRequired,
  load: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};

export default PatientRecordPage;
