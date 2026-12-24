import { getMedicalHistory } from "../../../services/patientServices";
import HistoryList from "../../PatientRecord/HistoryList";
import MyRecordPage from "./MyRecordPage";

const MyHistory = () => (
  <MyRecordPage title='Historia clínica' load={getMedicalHistory}>
    {(history) => (
      <>
        {history.length > 0 && (
          <p className='mb-4 text-gray-600'>Lo que anotó tu equipo médico, como lo escribió. Si algo no se entiende, preguntale en tu próximo turno.</p>
        )}
        <HistoryList
          history={history}
          emptyMessage='Tu historia clínica todavía no tiene entradas: aparecen acá cuando tu médico guarda sus notas.'
        />
      </>
    )}
  </MyRecordPage>
);

export default MyHistory;
