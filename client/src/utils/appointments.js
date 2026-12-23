import { today, weekdayOf } from "./dates";
import { formatHour, sortHours } from "./hourMapping";

// The API also returns the cancelled appointments
export const activeAppointments = (appointments) =>
  appointments.filter((appointment) => appointment.status !== "CANCELLED");

// Those of today are upcoming all day long, until the doctor attends them
export const isUpcoming = ({ status, appointmentDate }) =>
  status === "SCHEDULED" && appointmentDate >= today();

export const sortByDate = (appointments) => {
  const hours = sortHours(appointments.map(({ appointmentHour }) => appointmentHour));
  return [...appointments].sort(
    (a, b) =>
      a.appointmentDate.localeCompare(b.appointmentDate) ||
      hours.indexOf(a.appointmentHour) - hours.indexOf(b.appointmentHour)
  );
};

// The API accepts appointments up to a year ahead
export const lastBookableDay = () => {
  const day = today();
  const nextYear = Number(day.slice(0, 4)) + 1;
  return `${nextYear}${day.slice(4).replace("-02-29", "-02-28")}`;
};

// "2:00 PM" to 14
const hourNumber = (hour) => {
  const [time, half] = formatHour(hour).split(" ");
  return (parseInt(time, 10) % 12) + (half === "PM" ? 12 : 0);
};

const hasStarted = (hour) => hourNumber(hour) <= new Date().getHours();

// The hours of a day when the doctor works and neither they nor the patient have another appointment
export const freeHours = ({ workdays, schedule, busy }, day) => {
  if (day < today() || day > lastBookableDay() || !workdays?.includes(weekdayOf(day))) return [];
  const isFree = (hour) =>
    !busy.some((taken) => taken.appointmentDate === day && taken.appointmentHour === hour) &&
    (day !== today() || !hasStarted(hour));
  return sortHours(schedule || []).filter(isFree);
};

// The next one. Those of today whose hour started come along: the patient may still be waiting for the doctor
export const nextAppointments = (appointments) => {
  const upcoming = sortByDate(appointments.filter(isUpcoming));
  const next = upcoming.findIndex(
    ({ appointmentDate, appointmentHour }) => appointmentDate > today() || !hasStarted(appointmentHour)
  );
  return next === -1 ? upcoming : upcoming.slice(0, next + 1);
};
