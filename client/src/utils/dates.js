// "2026-12-23", as the API sends it, to "23/12/2026". Not through Date, which can move it to another day.
export const formatDate = (date) => (date ? date.split("-").reverse().join("/") : "");

// The day of a moment where the person is, as "2026-12-23". toISOString would give the day in UTC.
export const localDay = (moment) => {
  const date = new Date(moment);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const today = () => localDay(Date.now());
