import PropTypes from "prop-types";

// The types of study of the API, in the order they are offered
export const studyTypes = {
  LABORATORY: "Análisis de laboratorio",
  IMAGING: "Imágenes",
  CARDIOLOGY: "Cardiológico",
  BIOPSY: "Biopsia",
  OTHER: "Otro",
};

// A study as the API lists it
export const studyShape = PropTypes.shape({
  id: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  fileType: PropTypes.string.isRequired,
});
