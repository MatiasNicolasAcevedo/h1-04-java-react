import { getTreatments } from "../../../../services/patientServices";
import TreatmentList from "../../../PatientRecord/TreatmentList";
import PatientRecordPage from "../PatientRecordPage";

const TreatmentFollowUp = () => (
  <PatientRecordPage title='Tratamiento' load={getTreatments}>
    {(treatments) => (
      <>
        <TreatmentList treatments={treatments} emptyMessage='Este paciente no tiene tratamientos activos.' />
        <p className='mt-1 text-sm text-gray-600'>
          La adherencia, la alimentación y la actividad física del paciente todavía no se registran.
        </p>
      </>
    )}
  </PatientRecordPage>
);

export default TreatmentFollowUp;
