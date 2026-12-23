// The same limit as the API (server: spring.servlet.multipart.max-file-size)
export const MAX_FILE_MB = 10;

// The types the API recognizes and accepts, by the name it gives them
export const FILE_TYPES = {
  PDF: { label: "PDF", extension: "pdf", mime: "application/pdf" },
  PNG: { label: "Imagen PNG", extension: "png", mime: "image/png" },
  JPEG: { label: "Imagen JPG", extension: "jpg", mime: "image/jpeg" },
};

// Always a download: opening a file from outside inside the app could run its code
export const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Later, because the browser may still be reading it
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
