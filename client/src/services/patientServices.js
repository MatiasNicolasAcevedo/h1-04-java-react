import { authFetch } from './api';

export const getPatientById = async (token, id) => {
  const response = await authFetch(token, `patients/getPatientById/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching patient data');
  }
  return await response.json();
};
