import { getMedicalHistory } from "../../../../services/patientServices";
import HistoryList from "../../../PatientRecord/HistoryList";
import PatientRecordPage from "../PatientRecordPage";

const MedicalHistory = () => (
  <PatientRecordPage title='Historia clínica' load={getMedicalHistory}>
    {(history) => <HistoryList history={history} emptyMessage='La historia clínica de este paciente no tiene entradas.' />}
  </PatientRecordPage>
);

export default MedicalHistory;
