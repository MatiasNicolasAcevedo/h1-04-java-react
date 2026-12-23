

const hourMappings = {
  SEVEN_AM: "7:00 AM",
  EIGHT_AM: "8:00 AM",
  NINE_AM: "9:00 AM",
  TEN_AM: "10:00 AM",
  ELEVEN_AM: "11:00 AM",
  TWELVE_PM: "12:00 PM",
  ONE_PM: "1:00 PM",
  TWO_PM: "2:00 PM",
  THREE_PM: "3:00 PM",
  FOUR_PM: "4:00 PM",
  FIVE_PM: "5:00 PM",
  SIX_PM: "6:00 PM",
  SEVEN_PM: "7:00 PM",
  EIGHT_PM: "8:00 PM",
  NINE_PM: "9:00 PM",
  TEN_PM: "10:00 PM",
  ELEVEN_PM: "11:00 PM",
  TWELVE_AM: "12:00 AM",
};

const appointmentTypeTranslations = {
  OFFICE_VISIT: "Consulta en el consultorio",
  FOLLOW_UP: "Seguimiento",
  PSYCHOTHERAPY: "Psicoterapia",
  TREATMENTS: "Tratamientos",
  LAB: "Laboratorio",
  VACCINATION: "Vacunación",
  IMAGING: "Estudios por imágenes",
  SURGERY: "Cirugía",
  TELEMEDICINE: "Consulta a distancia",
  PREVENTIVE_CARE: "Cuidado preventivo",
  PHYSICAL_THERAPY: "Terapia física",
  SPECIALIST_CONSULTATION: "Consulta con especialista",
  DENTAL_CARE: "Cuidado dental",
  NUTRITIONAL_COUNSELING: "Asesoramiento nutricional",
  PRENATAL_CARE: "Cuidado prenatal",
  POSTNATAL_CARE: "Cuidado postnatal",
};
const specialtiesTranslation = {
  ALLERGY_AND_IMMUNOLOGY: "Alergología e inmunología",
  ANESTHESIOLOGY: "Anestesiología",
  CARDIOLOGY: "Cardiología",
  SURGERY: "Cirugía",
  PLASTIC_SURGERY: "Cirugía plástica",
  DERMATOLOGY: "Dermatología",
  ENDOCRINOLOGY: "Endocrinología",
  INFECTIOUS_DISEASES: "Enfermedades infecciosas",
  GASTROENTEROLOGY: "Gastroenterología",
  GERIATRICS: "Geriatría",
  GYNECOLOGY: "Ginecología",
  HEMATOLOGY: "Hematología",
  INTERNAL_MEDICINE: "Medicina interna",
  NEPHROLOGY: "Nefrología",
  PNEUMONOLOGY: "Neumonología",
  NEUROSURGERY: "Neurocirugía",
  NEUROLOGY: "Neurología",
  NUTRITION: "Nutrición",
  OBSTETRICS: "Obstetricia",
  OPHTHALMOLOGY: "Oftalmología",
  ONCOLOGY: "Oncología",
  ORTHOPEDICS: "Ortopedia",
  OTOLARYNGOLOGY: "Otorrinolaringología",
  PATHOLOGY: "Patología",
  PEDIATRICS: "Pediatría",
  PSYCHOLOGY: "Psicología",
  PSYCHIATRY: "Psiquiatría",
  RADIOLOGY: "Radiología",
  REHABILITATION: "Rehabilitación",
  RHEUMATOLOGY: "Reumatología",
  UROLOGY: "Urología",
}

// In the order of the list the patient sees, and of the day
const appointmentTypes = Object.keys(appointmentTypeTranslations);
const specialties = Object.entries(specialtiesTranslation);
const sortHours = (hours) => {
  const order = Object.keys(hourMappings);
  return [...hours].sort((a, b) => order.indexOf(a) - order.indexOf(b));
};

const formatHour = (hour) => hourMappings[hour] || hour;
const translateAppointmentType = (type) => appointmentTypeTranslations[type.toUpperCase()] || type;
const translateSpecialty = (specialty) => specialtiesTranslation[specialty.toUpperCase()] || specialty;
export { appointmentTypes, specialties, sortHours, formatHour, translateAppointmentType, translateSpecialty };
