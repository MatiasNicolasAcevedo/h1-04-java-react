// "2026-12-23", as the API sends it, to "23/12/2026". Not through Date, which can move it to another day.
export const formatDate = (date) => (date ? date.split("-").reverse().join("/") : "");

// Today where the person is, as "2026-12-23". toISOString would give the day in UTC.
export const today = () => {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
