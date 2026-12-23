import { getPrescriptions } from "../../../../services/patientServices";
import PrescriptionList from "../../../PatientRecord/PrescriptionList";
import PatientRecordPage from "../PatientRecordPage";

const PatientMedication = () => (
  <PatientRecordPage title='Medicación' load={getPrescriptions}>
    {(prescriptions) => (
      <PrescriptionList prescriptions={prescriptions} emptyMessage='Este paciente no tiene medicación activa.' />
    )}
  </PatientRecordPage>
);

export default PatientMedication;
