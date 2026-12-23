import { useState } from "react";
import PropTypes from "prop-types";
import { isUpcoming } from "../../utils/appointments";
import { addDays, formatLongDate, formatMonth, startOfWeek, today } from "../../utils/dates";

const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

// The appointments must come sorted by date
const WeekAgenda = ({ appointments, renderAppointment, emptyMessage }) => {
  const [selectedDay, setSelectedDay] = useState(today);

  const monday = startOfWeek(selectedDay);
  const week = weekdays.map((name, index) => ({ name, day: addDays(monday, index) }));
  const ofDay = (day) => appointments.filter(({ appointmentDate }) => appointmentDate === day);
  const shown = ofDay(selectedDay);
  const next = appointments.find(
    (appointment) => isUpcoming(appointment) && appointment.appointmentDate > selectedDay
  );

  const arrow = (label, days, symbol) => (
    <button
      type='button'
      aria-label={label}
      onClick={() => setSelectedDay(addDays(selectedDay, days))}
      className='w-10 h-10 rounded-full bg-white shadow text-2xl leading-none text-brand'
    >
      {symbol}
    </button>
  );

  return (
    <div className='flex flex-col'>
      <div className='flex items-center justify-between mb-3'>
        {arrow("Semana anterior", -7, "‹")}
        <div className='text-center'>
          <p className='font-bold text-lg'>{formatMonth(selectedDay)}</p>
          {selectedDay !== today() && (
            <button type='button' className='text-sm font-semibold text-brand' onClick={() => setSelectedDay(today())}>
              Volver a hoy
            </button>
          )}
        </div>
        {arrow("Semana siguiente", 7, "›")}
      </div>

      <div className='grid grid-cols-7 gap-1'>
        {week.map(({ name, day }) => {
          const amount = ofDay(day).length;
          const isSelected = day === selectedDay;
          return (
            <button
              key={day}
              type='button'
              aria-pressed={isSelected}
              aria-current={day === today() ? "date" : undefined}
              aria-label={`${formatLongDate(day)}: ${amount === 1 ? "1 turno" : `${amount} turnos`}`}
              onClick={() => setSelectedDay(day)}
              className={`flex flex-col items-center py-2 rounded-[10px] ${
                isSelected ? "bg-brand text-white" : "bg-white shadow"
              }`}
            >
              <span className='text-xs'>{name}</span>
              <span className={`text-lg ${day === today() ? "font-bold underline" : ""}`}>{Number(day.slice(8))}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  amount === 0 ? "bg-transparent" : isSelected ? "bg-white" : "bg-brand"
                }`}
              />
            </button>
          );
        })}
      </div>

      <h3 className='mt-5 mb-2 text-brand font-bold'>
        {selectedDay === today() ? `Hoy, ${formatLongDate(selectedDay).toLowerCase()}` : formatLongDate(selectedDay)}
      </h3>
      {shown.map(renderAppointment)}
      {shown.length === 0 && (
        <div className='bg-white rounded-[10px] shadow p-6 text-center text-gray-600'>
          <p>{emptyMessage}</p>
          {next && (
            <button
              type='button'
              className='mt-2 font-semibold text-brand'
              onClick={() => setSelectedDay(next.appointmentDate)}
            >
              Ir al próximo: {formatLongDate(next.appointmentDate).toLowerCase()}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

WeekAgenda.propTypes = {
  appointments: PropTypes.array.isRequired,
  renderAppointment: PropTypes.func.isRequired,
  emptyMessage: PropTypes.string.isRequired,
};

export default WeekAgenda;
