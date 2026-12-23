import PropTypes from "prop-types";
import { formatDate } from "../../utils/dates";
import CurrentAndPrevious from "./CurrentAndPrevious";
import RecordCard from "./RecordCard";

const medicationsOf = ({ medicalPrescriptions }) =>
  (medicalPrescriptions || [])
    .filter(({ active }) => active !== false)
    .map(({ medication }) => medication.medicationName)
    .join(", ");

const TreatmentList = ({ treatments, emptyMessage }) => (
  <CurrentAndPrevious
    items={treatments}
    currentTitle='Tratamientos actuales'
    previousTitle='Tratamientos anteriores'
    emptyMessage={emptyMessage}
    renderItem={(treatment) => (
      <RecordCard key={treatment.id} title={treatment.treatmentName}>
        <p>{treatment.indications}</p>
        <p>Medicación: {medicationsOf(treatment) || "sin recetas activas"}</p>
        <p className='mt-1 text-sm text-gray-600'>Desde el {formatDate(treatment.startDate)}</p>
      </RecordCard>
    )}
  />
);

TreatmentList.propTypes = {
  treatments: PropTypes.array.isRequired,
  emptyMessage: PropTypes.string.isRequired,
};

export default TreatmentList;
