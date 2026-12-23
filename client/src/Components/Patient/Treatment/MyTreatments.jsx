import { getTreatments } from "../../../services/patientServices";
import TreatmentList from "../../PatientRecord/TreatmentList";
import MyRecordPage from "./MyRecordPage";

const MyTreatments = () => (
  <MyRecordPage title='Tratamiento' load={getTreatments}>
    {(treatments) => <TreatmentList treatments={treatments} emptyMessage='No tenés tratamientos activos.' />}
  </MyRecordPage>
);

export default MyTreatments;
