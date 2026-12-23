const DOCUMENT_TYPES = {
  DNI: "DNI",
  LE: "Libreta de enrolamiento",
  LC: "Libreta cívica",
  PASSPORT: "Pasaporte",
  CUIL: "CUIL",
  CUIT: "CUIT",
  FOREIGN_ID: "Documento extranjero",
};

export const documentTypes = Object.entries(DOCUMENT_TYPES);

// What both lists show of the account of a person
export const personOf = ({ firstName, lastName, email, isActive, document }) => ({
  name: `${firstName} ${lastName}`,
  isActive: isActive !== false,
  document: document?.documentNumber
    ? `${DOCUMENT_TYPES[document.documentType] || "Documento"} ${document.documentNumber}`
    : "Sin documento cargado",
  email,
});

const NAME = /^[\p{L}\s]+$/u;

// The same rules as the API, which answers in English
export const validatePerson = (form) => {
  const errors = {};
  for (const [field, missing] of [["firstName", "Escribí el nombre."], ["lastName", "Escribí el apellido."]]) {
    const value = form[field].trim();
    if (!value) errors[field] = missing;
    else if (!NAME.test(value)) errors[field] = "Usá solo letras y espacios.";
    else if (value.length > 50) errors[field] = "Usá hasta 50 letras.";
  }
  const email = form.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) errors.email = "Escribí un correo válido, como nombre@dominio.com.";
  else if (email.length > 50) errors.email = "Usá un correo de hasta 50 caracteres.";
  if (!form.documentType) errors.documentType = "Elegí el tipo de documento.";
  if (!/^\d{8}$/.test(form.documentNumber.trim())) errors.documentNumber = "Escribí los 8 números, sin puntos.";
  if (form.phone.trim() && !/^\+?\d{1,14}$/.test(form.phone.trim())) {
    errors.phone = "Escribí solo números, con un + adelante si hace falta.";
  }
  if (!form.idFinancier) errors.idFinancier = "Elegí la obra social.";
  return errors;
};
