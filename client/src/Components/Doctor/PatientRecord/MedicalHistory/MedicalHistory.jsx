import { getPatientById } from "../../../../services/patientServices";
import PatientRecordPage from "../PatientRecordPage";
import RecordCard from "../../../PatientRecord/RecordCard";

const loadHistory = async (token, id) => (await getPatientById(token, id)).patient.medicalHistory || [];

const MedicalHistory = () => (
  <PatientRecordPage title='Historia clínica' load={loadHistory}>
    {(history) =>
      history.length > 0 ? (
        <>
          {history.map((entry, index) => (
            <RecordCard key={index}>
              <p>{entry}</p>
            </RecordCard>
          ))}
          <p className='mt-1 text-sm text-gray-600'>Las entradas se guardan sin fecha ni autor.</p>
        </>
      ) : (
        <p>La historia clínica de este paciente no tiene entradas.</p>
      )
    }
  </PatientRecordPage>
);

export default MedicalHistory;
