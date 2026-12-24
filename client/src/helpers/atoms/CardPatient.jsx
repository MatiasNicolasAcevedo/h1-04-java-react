import PropTypes from "prop-types";
import { getImageById } from "../../Assets/images";
import { formatHour, translateAppointmentType } from "../../utils/hourMapping";
import AppointmentStatus from "./AppointmentStatus";
import PersonCard from "./PersonCard";

// An appointment in the agenda of the doctor: it opens the page before the consultation
export default function CardPatient(props) {
  const image = getImageById(props.id);

  return (
    <div className='mb-3 flex items-center gap-3'>
      <p className='w-20 shrink-0 border-l-2 border-brand pl-3 text-sm font-semibold text-brand-dark'>
        {formatHour(props.time)}
      </p>
      <PersonCard
        image={image}
        name={props.name}
        details={[translateAppointmentType(props.description)]}
        to='/previous-consultation'
        state={{ patient: { ...props, image } }}
      >
        <AppointmentStatus status={props.status} date={props.date} />
      </PersonCard>
    </div>
  );
}

CardPatient.propTypes = {
  id: PropTypes.number,
  appointmentId: PropTypes.number,
  status: PropTypes.string,
  time: PropTypes.string,
  name: PropTypes.string,
  date: PropTypes.string,
  description: PropTypes.string,
  reason: PropTypes.string,
};
