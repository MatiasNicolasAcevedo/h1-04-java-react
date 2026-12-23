// The API keeps only the content of a file, in base64: its type is in the first bytes
const KNOWN_TYPES = [
  { start: "JVBERi", label: "PDF", extension: "pdf", mime: "application/pdf" },
  { start: "iVBORw0KGgo", label: "Imagen PNG", extension: "png", mime: "image/png" },
  { start: "/9j/", label: "Imagen JPG", extension: "jpg", mime: "image/jpeg" },
];
const UNKNOWN_TYPE = { label: "Tipo de archivo desconocido", extension: "bin", mime: "application/octet-stream" };

export const fileType = (base64) => KNOWN_TYPES.find(({ start }) => base64.startsWith(start)) || UNKNOWN_TYPE;

// Always a download: opening a file of an unknown origin inside the app could run its code
export const downloadFile = (base64, name) => {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const { extension, mime } = fileType(base64);
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Later, because the browser may still be reading it
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
