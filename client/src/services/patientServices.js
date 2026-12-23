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

// The content of each file, in base64: the API keeps no name, date or type
export const getPatientFiles = async (token, id) => {
  const response = await authFetch(token, `patients/getPatientFiles/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching patient files');
  }
  return (await response.json()).files;
};
