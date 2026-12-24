import { getTreatments } from "../../../../services/patientServices";
import TreatmentList from "../../../PatientRecord/TreatmentList";
import PatientRecordPage from "../PatientRecordPage";

const TreatmentFollowUp = () => (
  <PatientRecordPage title='Tratamiento' load={getTreatments}>
    {(treatments) => (
      <TreatmentList treatments={treatments} emptyMessage='Este paciente no tiene tratamientos activos.' />
    )}
  </PatientRecordPage>
);

export default TreatmentFollowUp;
