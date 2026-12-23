import { useState } from "react";
import PropTypes from "prop-types";
import { addDays, addMonths, formatLongDate, formatMonth, startOfWeek, today } from "../../utils/dates";

const initials = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

// A month to look at or to choose a day from. Only the enabled days can be chosen.
const MonthCalendar = ({ selected, onSelect, isEnabled, min, max }) => {
  const [month, setMonth] = useState(() => addMonths(selected || today(), 0));

  const nextMonth = addMonths(month, 1);
  const days = [];
  for (let day = startOfWeek(month); day < nextMonth; day = addDays(day, 1)) days.push(day);

  const arrow = (label, target, disabled, symbol) => (
    <button
      type='button'
      aria-label={label}
      disabled={disabled}
      onClick={() => setMonth(target)}
      className='w-10 h-10 rounded-full text-2xl leading-none disabled:opacity-30 text-brand'
    >
      {symbol}
    </button>
  );

  return (
    <div className='w-full max-w-sm mx-auto p-4 rounded-[10px] bg-white shadow-md'>
      <div className='flex items-center justify-between mb-3'>
        {arrow("Mes anterior", addMonths(month, -1), Boolean(min) && month <= min, "‹")}
        <p className='font-bold text-lg text-gray-800' aria-live='polite'>{formatMonth(month)}</p>
        {arrow("Mes siguiente", nextMonth, Boolean(max) && nextMonth > max, "›")}
      </div>
      <div className='grid grid-cols-7 text-center gap-y-1'>
        {initials.map((initial) => (
          <div key={initial} className='text-sm text-gray-600 pb-1' aria-hidden='true'>
            {initial}
          </div>
        ))}
        {days.map((day) => {
          if (day < month) return <span key={day} />;
          const isSelected = day === selected;
          const enabled = isEnabled(day);
          const look = isSelected ? "bg-brand text-white font-semibold" : enabled ? "bg-brand-soft text-brand-dark font-semibold" : "text-gray-600 opacity-50";
          return (
            <button
              key={day}
              type='button'
              aria-label={formatLongDate(day)}
              aria-pressed={isSelected}
              aria-current={day === today() ? "date" : undefined}
              disabled={!enabled}
              onClick={() => onSelect(day)}
              className={`w-full max-w-10 h-10 mx-auto rounded-[10px] ${look} ${day === today() ? "underline font-bold" : ""}`}
            >
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
};

MonthCalendar.propTypes = {
  selected: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  isEnabled: PropTypes.func.isRequired,
  min: PropTypes.string,
  max: PropTypes.string,
};

export default MonthCalendar;
