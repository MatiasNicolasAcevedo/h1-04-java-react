import { Navigate, useLocation } from "react-router-dom";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";
import MainRecords from "./MainRecords";

const PatientRecords = () => {
  const { patient } = useLocation().state || {};

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/patientLists' replace />;

  return (
    <section>
      <DoctorHeader text='Ficha del paciente' />
      <PatientBanner patient={patient} />
      <MainRecords patient={patient} />
    </section>
  );
};

export default PatientRecords;
