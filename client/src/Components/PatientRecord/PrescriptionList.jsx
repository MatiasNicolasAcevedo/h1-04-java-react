import PropTypes from "prop-types";
import { formatDate } from "../../utils/dates";
import CurrentAndPrevious from "./CurrentAndPrevious";
import RecordCard from "./RecordCard";

const PrescriptionList = ({ prescriptions, emptyMessage }) => (
  <CurrentAndPrevious
    items={prescriptions}
    currentTitle='Medicación actual'
    previousTitle='Medicación anterior'
    emptyMessage={emptyMessage}
    renderItem={(prescription) => (
      <RecordCard key={prescription.id} title={prescription.medication.medicationName}>
        <p>Dosis: {prescription.doseSize}</p>
        <p>Frecuencia: {prescription.doseFrequency}</p>
        <p>Indicaciones: {prescription.indications}</p>
        <p>Tratamiento: {prescription.treatmentName}</p>
        <p className='mt-1 text-sm text-gray-600'>Recetada el {formatDate(prescription.datePrescription)}</p>
      </RecordCard>
    )}
  />
);

PrescriptionList.propTypes = {
  prescriptions: PropTypes.array.isRequired,
  emptyMessage: PropTypes.string.isRequired,
};

export default PrescriptionList;
