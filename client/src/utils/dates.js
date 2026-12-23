// "2026-12-23", as the API sends it, to "23/12/2026". Not through Date, which can move it to another day.
export const formatDate = (date) => (date ? date.split("-").reverse().join("/") : "");

// The day of a moment where the person is, as "2026-12-23". toISOString would give the day in UTC.
export const localDay = (moment) => {
  const date = new Date(moment);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const today = () => localDay(Date.now());

// Local noon, so a change of clock never moves it to another day
const toDate = (day) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
};

export const addDays = (day, days) => {
  const date = toDate(day);
  date.setDate(date.getDate() + days);
  return localDay(date);
};

// The first day of the month that is so many months away
export const addMonths = (day, months) => {
  const date = toDate(day);
  return localDay(new Date(date.getFullYear(), date.getMonth() + months, 1, 12));
};

const weekdays = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// As the API names it: "MONDAY"
export const weekdayOf = (day) => weekdays[toDate(day).getDay()];

export const startOfWeek = (day) => addDays(day, -((toDate(day).getDay() + 6) % 7));

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// "Lunes 28 de diciembre", with the year only when it is not this one
export const formatLongDate = (day) => {
  if (!day) return "";
  const date = toDate(day);
  const weekday = date.toLocaleDateString("es-AR", { weekday: "long" });
  const month = date.toLocaleDateString("es-AR", { month: "long" });
  const year = day.slice(0, 4) === today().slice(0, 4) ? "" : ` de ${day.slice(0, 4)}`;
  return `${capitalize(weekday)} ${date.getDate()} de ${month}${year}`;
};

// "Diciembre 2026"
export const formatMonth = (day) =>
  `${capitalize(toDate(day).toLocaleDateString("es-AR", { month: "long" }))} ${day.slice(0, 4)}`;
