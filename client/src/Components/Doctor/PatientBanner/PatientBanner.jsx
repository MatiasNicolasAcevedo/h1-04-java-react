import PropTypes from "prop-types";
import { getImageById } from "../../../Assets/images";

// Who the page is about: always the same, at the top of the record and of the consultation
const PatientBanner = ({ patient, detail }) => (
  <section className='mb-6 flex items-center gap-4'>
    <img
      src={patient.image || getImageById(patient.id)}
      alt={patient.name}
      className='h-16 w-16 shrink-0 rounded-full object-cover'
    />
    <div className='min-w-0'>
      <h2 className='text-lg font-semibold text-gray-800'>{patient.name}</h2>
      {detail && <p className='text-gray-600'>{detail}</p>}
    </div>
  </section>
);

PatientBanner.propTypes = {
  patient: PropTypes.shape({
    id: PropTypes.number,
    name: PropTypes.string,
    image: PropTypes.string,
  }).isRequired,
  detail: PropTypes.string,
};

export default PatientBanner;
