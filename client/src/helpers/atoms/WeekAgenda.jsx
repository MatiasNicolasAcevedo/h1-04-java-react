import { useState } from "react";
import PropTypes from "prop-types";
import { isUpcoming } from "../../utils/appointments";
import { addDays, formatLongDate, formatMonth, startOfWeek, today } from "../../utils/dates";
import Button from "./Button";

const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

// Starts with the text of the button ("Lun 28"), so whoever dictates what they see can choose it
const dayLabel = (name, day, amount) =>
  `${formatLongDate(day).replace(/^\S+/, name)}: ${amount === 1 ? "1 turno" : `${amount} turnos`}`;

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
      className='w-10 h-10 rounded-full border border-gray-200 bg-white shadow-sm text-2xl leading-none text-brand'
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
            <Button variant='link' onClick={() => setSelectedDay(today())}>
              Volver a hoy
            </Button>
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
              aria-label={dayLabel(name, day, amount)}
              onClick={() => setSelectedDay(day)}
              className={`flex flex-col items-center py-2 rounded-[10px] ${
                isSelected ? "bg-brand text-white" : "border border-gray-200 bg-white"
              }`}
            >
              <span className='text-xs'>{name}</span>{" "}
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

      <h2 className='mt-6 mb-3 text-lg font-semibold text-gray-800'>
        {selectedDay === today() ? `Hoy, ${formatLongDate(selectedDay).toLowerCase()}` : formatLongDate(selectedDay)}
      </h2>
      {shown.map(renderAppointment)}
      {shown.length === 0 && (
        <div className='bg-white rounded-[10px] border border-gray-200 shadow-sm p-6 text-center text-gray-600'>
          <p>{emptyMessage}</p>
          {next && (
            <Button variant='link' className='mt-2' onClick={() => setSelectedDay(next.appointmentDate)}>
              Ir al próximo: {formatLongDate(next.appointmentDate).toLowerCase()}
            </Button>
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
