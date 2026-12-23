import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiCalendar, FiChevronRight } from "react-icons/fi";
import AppointmentStatus from "../../../helpers/atoms/AppointmentStatus";
import { formatLongDate } from "../../../utils/dates";
import { formatHour, translateAppointmentType } from "../../../utils/hourMapping";

const BASE = "block rounded-[10px] border border-gray-200 bg-white p-4 shadow-sm";

// An appointment of the patient. With `href` it opens the list; `children` is what can be done with it
const Turns = ({ doctor, date, time, href, type, status, children }) => {
  const content = (
    <div className='flex items-start gap-4'>
      <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-dark'>
        <FiCalendar className='h-5 w-5' aria-hidden='true' />
      </span>
      <div className='min-w-0 flex-1'>
        <p className='font-semibold text-gray-800'>
          {date && `${formatLongDate(date)}, `}
          {formatHour(time)}
        </p>
        <p className='text-gray-600'>{translateAppointmentType(type)}</p>
        <p className='text-sm text-gray-600'>Dr/a. {doctor}</p>
        {status && (
          <div className='mt-2'>
            <AppointmentStatus status={status} date={date} />
          </div>
        )}
      </div>
      {href && <FiChevronRight className='h-5 w-5 shrink-0 self-center text-gray-500' aria-hidden='true' />}
    </div>
  );
  return href ? (
    <Link to={href} className={`${BASE} transition-colors hover:border-brand`}>
      {content}
    </Link>
  ) : (
    <div className={BASE}>
      {content}
      {children}
    </div>
  );
};

Turns.propTypes = {
  doctor: PropTypes.string.isRequired,
  date: PropTypes.string,
  time: PropTypes.string.isRequired,
  href: PropTypes.string,
  type: PropTypes.string,
  status: PropTypes.string,
  children: PropTypes.node,
};

export default Turns;
