// "2026-12-23", as the API sends it, to "23/12/2026". Not through Date, which can move it to another day.
export const formatDate = (date) => (date ? date.split("-").reverse().join("/") : "");
