import PropTypes from "prop-types";
import { formatLongDate, today } from "../../utils/dates";
import { freeHours, lastBookableDay } from "../../utils/appointments";
import { formatHour } from "../../utils/hourMapping";
import MonthCalendar from "./MonthCalendar";
import { calendarThemes } from "./calendarThemes";

// Chooses the date and then the hour of an appointment, among the ones that are free
const AppointmentPicker = ({ theme, availability, date, hour, onChange }) => {
  const colors = calendarThemes[theme];
  const hours = date ? freeHours(availability, date) : [];

  if (!availability.workdays?.length) return <p>No hay días de atención cargados.</p>;

  return (
    <div className='flex flex-col gap-5'>
      <div>
        <h3 className='mb-2 font-medium text-gray'>Día</h3>
        <MonthCalendar
          theme={theme}
          selected={date}
          onSelect={(day) => onChange({ date: day, hour: null })}
          isEnabled={(day) => freeHours(availability, day).length > 0}
          min={today()}
          max={lastBookableDay()}
        />
        <p className='mt-2 text-sm text-center text-gray'>Se pueden elegir los días con horarios libres.</p>
      </div>
      {date && (
        <div>
          <h3 className='mb-2 font-medium text-gray'>Horario del {formatLongDate(date).toLowerCase()}</h3>
          <div className='grid grid-cols-3 gap-2 max-w-sm mx-auto'>
            {hours.map((option) => (
              <button
                key={option}
                type='button'
                aria-pressed={hour === option}
                onClick={() => onChange({ date, hour: option })}
                className={`py-3 rounded-xl ${hour === option ? colors.selected : colors.option}`}
              >
                {formatHour(option)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

AppointmentPicker.propTypes = {
  theme: PropTypes.oneOf(Object.keys(calendarThemes)).isRequired,
  availability: PropTypes.shape({
    workdays: PropTypes.arrayOf(PropTypes.string),
    schedule: PropTypes.arrayOf(PropTypes.string),
    busy: PropTypes.array.isRequired,
  }).isRequired,
  date: PropTypes.string,
  hour: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

export default AppointmentPicker;
