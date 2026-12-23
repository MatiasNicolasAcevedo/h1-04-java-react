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

// Returns the saved study. An error without status means that the answer never arrived: it may be saved or not
export const uploadPatientFile = async (token, patientId, { file, name, date, type }) => {
  const body = new FormData();
  Object.entries({ file, name, date, type }).forEach(([field, value]) => body.append(field, value));
  const response = await authFetch(token, `patients/uploadFile/${patientId}`, { method: 'POST', body });
  if (!response.ok) {
    const error = new Error('Error uploading the file');
    error.status = response.status;
    throw error;
  }
  return (await response.json()).file;
};
