import PropTypes from "prop-types";
import { getPatientById } from "../../../../services/patientServices";
import { formatDate } from "../../../../utils/dates";
import PatientRecordPage from "../PatientRecordPage";
import RecordCard from "../RecordCard";

const loadPrescriptions = async (token, id) => {
  const { patient } = await getPatientById(token, id);
  return (patient.treatments || []).flatMap((treatment) =>
    (treatment.medicalPrescriptions || []).map((prescription) => ({
      ...prescription,
      treatmentName: treatment.treatmentName,
      // A prescription of a treatment that ended is no longer in use either
      active: prescription.active !== false && treatment.active !== false,
    }))
  );
};

const Prescription = ({ prescription }) => (
  <RecordCard title={prescription.medication.medicationName}>
    <p>Dosis: {prescription.doseSize}</p>
    <p>Frecuencia: {prescription.doseFrequency}</p>
    <p>Indicaciones: {prescription.indications}</p>
    <p>Tratamiento: {prescription.treatmentName}</p>
    <p className='mt-1 text-sm text-gray-600'>Recetada el {formatDate(prescription.datePrescription)}</p>
  </RecordCard>
);

Prescription.propTypes = {
  prescription: PropTypes.object.isRequired,
};

const PatientMedication = () => (
  <PatientRecordPage title='Medicación' load={loadPrescriptions}>
    {(prescriptions) => {
      const current = prescriptions.filter(({ active }) => active);
      const previous = prescriptions.filter(({ active }) => !active);
      return (
        <>
          <h3 className='mb-3 font-semibold text-gray-800'>Medicación actual</h3>
          {current.length > 0 ? (
            current.map((prescription) => <Prescription key={prescription.id} prescription={prescription} />)
          ) : (
            <p className='mb-5'>Este paciente no tiene medicación activa.</p>
          )}
          {previous.length > 0 && (
            <>
              <h3 className='mb-3 font-semibold text-gray-800'>Medicación anterior</h3>
              {previous.map((prescription) => (
                <Prescription key={prescription.id} prescription={prescription} />
              ))}
            </>
          )}
        </>
      );
    }}
  </PatientRecordPage>
);

export default PatientMedication;
