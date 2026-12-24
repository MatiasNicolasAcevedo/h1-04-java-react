import { authFetch } from './api';

// Longest entry the API accepts in the medical history
export const MAX_HISTORY_ENTRY = 5000;

export const getPatientById = async (token, id) => {
  const response = await authFetch(token, `patients/getPatientById/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching patient data');
  }
  return await response.json();
};

export const addMedicalHistory = async (token, patientId, medicalHistoryEntry) => {
  const response = await authFetch(token, `patients/addMedicalHistory/${patientId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ medicalHistoryEntry }),
  });
  if (!response.ok) {
    throw new Error('Error saving the medical history');
  }
  return await response.json();
};

// The studies of a patient, the newest first: id, name, date, type and fileType. The content is downloaded separately
export const getPatientFiles = async (token, id) => {
  const response = await authFetch(token, `patients/getPatientFiles/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching patient files');
  }
  return (await response.json()).files;
};

export const downloadPatientFile = async (token, patientId, fileId) => {
  const response = await authFetch(token, `patients/downloadFile/${patientId}/${fileId}`);
  if (!response.ok) {
    throw new Error('Error downloading the file');
  }
  return await response.blob();
};

// For the changes to the studies. An error without status means that the answer never arrived: it may be saved or not
const send = async (token, path, options) => {
  const response = await authFetch(token, path, options);
  if (!response.ok) {
    const error = new Error(`Error in ${path}`);
    error.status = response.status;
    throw error;
  }
  return await response.json();
};

// Returns the saved study
export const uploadPatientFile = async (token, patientId, { file, name, date, type }) => {
  const body = new FormData();
  Object.entries({ file, name, date, type }).forEach(([field, value]) => body.append(field, value));
  return (await send(token, `patients/uploadFile/${patientId}`, { method: 'POST', body })).file;
};

// Returns the corrected study
export const updatePatientFile = async (token, patientId, fileId, { name, date, type }) => {
  const data = await send(token, `patients/updateFile/${patientId}/${fileId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, date, type }),
  });
  return data.file;
};

// The API keeps it, to restore it later
export const removePatientFile = (token, patientId, fileId) =>
  send(token, `patients/removeFile/${patientId}/${fileId}`, { method: 'DELETE' });

// The removed studies, the last one first: also with removedAt and removedBy
export const getRemovedPatientFiles = async (token, patientId) =>
  (await send(token, `patients/getRemovedFiles/${patientId}`)).files;

// Returns the restored study
export const restorePatientFile = async (token, patientId, fileId) =>
  (await send(token, `patients/restoreFile/${patientId}/${fileId}`, { method: 'PUT' })).file;

// The notes of every consultation, as the doctors wrote them
export const getMedicalHistory = async (token, id) => (await getPatientById(token, id)).patient.medicalHistory || [];

export const getTreatments = async (token, id) => (await getPatientById(token, id)).patient.treatments || [];

// The prescriptions of every treatment, with its name
export const getPrescriptions = async (token, id) =>
  (await getTreatments(token, id)).flatMap((treatment) =>
    (treatment.medicalPrescriptions || []).map((prescription) => ({
      ...prescription,
      treatmentName: treatment.treatmentName,
      // A prescription of a treatment that ended is no longer in use either
      active: prescription.active !== false && treatment.active !== false,
    }))
  );
