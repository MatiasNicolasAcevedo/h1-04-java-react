import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import arrow from "../../../Assets/Imgs/arrowWhite.png";
import calendar from "../../../Assets/Imgs/calendarOther.svg";
import AppointmentStatus from "../../../helpers/atoms/AppointmentStatus";
import { formatLongDate } from "../../../utils/dates";
import { formatHour, translateAppointmentType } from "../../../utils/hourMapping";

const Turns = ({ doctor, date, time, href, type, status }) => {
  return (
    <div className='flex items-center justify-between gap-3 shadow-md px-4 py-3 rounded-2xl bg-white'>
      <div className='flex gap-4 items-start'>
        <img src={calendar} alt='' className='w-5 mt-1' />
        <div className='text-purple'>
          <p className='font-bold'>{date ? `${formatLongDate(date)}, ${formatHour(time)}` : formatHour(time)}</p>
          <p className='text-sm'>{translateAppointmentType(type)}</p>
          <p className='text-sm text-gray'>Dr/a. {doctor}</p>
        </div>
      </div>

      {status && <AppointmentStatus status={status} date={date} />}
      {href && (
        <Link to={href} aria-label='Ver mis turnos' className='shrink-0'>
          <img src={arrow} alt='' className='w-9 h-9 rounded-full p-3 bg-purpleClear' />
        </Link>
      )}
    </div>
  );
};

Turns.propTypes = {
  doctor: PropTypes.string,
  date: PropTypes.string,
  time: PropTypes.string,
  href: PropTypes.string,
  type: PropTypes.string,
  status: PropTypes.string,
};

export default Turns;
