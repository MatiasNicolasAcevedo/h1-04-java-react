import PropTypes from "prop-types";
import { getPatientById } from "../../../../services/patientServices";
import { formatDate } from "../../../../utils/dates";
import PatientRecordPage from "../PatientRecordPage";
import RecordCard from "../RecordCard";

const loadTreatments = async (token, id) => (await getPatientById(token, id)).patient.treatments || [];

const Treatment = ({ treatment }) => {
  const medications = (treatment.medicalPrescriptions || [])
    .filter(({ active }) => active !== false)
    .map(({ medication }) => medication.medicationName);

  return (
    <RecordCard title={treatment.treatmentName}>
      <p>{treatment.indications}</p>
      <p>Medicación: {medications.length > 0 ? medications.join(", ") : "sin recetas activas"}</p>
      <p className='mt-1 text-sm text-gray-600'>Desde el {formatDate(treatment.startDate)}</p>
    </RecordCard>
  );
};

Treatment.propTypes = {
  treatment: PropTypes.object.isRequired,
};

const TreatmentFollowUp = () => (
  <PatientRecordPage title='Tratamiento' load={loadTreatments}>
    {(treatments) => {
      const current = treatments.filter(({ active }) => active !== false);
      const previous = treatments.filter(({ active }) => active === false);
      return (
        <>
          <h3 className='mb-3 font-semibold text-gray-800'>Tratamientos actuales</h3>
          {current.length > 0 ? (
            current.map((treatment) => <Treatment key={treatment.id} treatment={treatment} />)
          ) : (
            <p className='mb-5'>Este paciente no tiene tratamientos activos.</p>
          )}
          {previous.length > 0 && (
            <>
              <h3 className='mb-3 font-semibold text-gray-800'>Tratamientos anteriores</h3>
              {previous.map((treatment) => (
                <Treatment key={treatment.id} treatment={treatment} />
              ))}
            </>
          )}
          <p className='mt-1 text-sm text-gray-600'>
            La adherencia, la alimentación y la actividad física del paciente todavía no se registran.
          </p>
        </>
      );
    }}
  </PatientRecordPage>
);

export default TreatmentFollowUp;
