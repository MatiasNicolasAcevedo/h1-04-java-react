import { getPrescriptions } from "../../../services/patientServices";
import PrescriptionList from "../../PatientRecord/PrescriptionList";
import MyRecordPage from "./MyRecordPage";

const MyMedication = () => (
  <MyRecordPage title='Medicación' load={getPrescriptions}>
    {(prescriptions) => <PrescriptionList prescriptions={prescriptions} emptyMessage='No tenés medicación activa.' />}
  </MyRecordPage>
);

export default MyMedication;
