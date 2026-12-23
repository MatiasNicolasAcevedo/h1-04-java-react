import { useContext } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../context/DoctorContext";
import PatientData from "../../PatientRecord/PatientData";
import PatientHeader from "../PatientHeader/PatientHeader";

// A page with the data of the patient who is using the app
const MyRecordPage = ({ title, load, children }) => {
  const { authData } = useContext(DoctorContext);

  return (
    <section className='max-w-2xl'>
      <PatientHeader text={title} />
      {authData && (
        <PatientData
          patientId={authData.id}
          load={load}
          errorMessage='No pudimos cargar tus datos. Probá de nuevo en unos minutos.'
        >
          {children}
        </PatientData>
      )}
    </section>
  );
};

MyRecordPage.propTypes = {
  title: PropTypes.string.isRequired,
  load: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};

export default MyRecordPage;
