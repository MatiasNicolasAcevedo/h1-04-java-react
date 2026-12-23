// To search: "Gómez" is also found as "gomez"
export const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
