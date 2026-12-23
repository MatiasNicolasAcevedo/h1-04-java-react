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
