import { authFetch } from './api';

export const fetchDoctors = async (token) => {
  const response = await authFetch(token, `doctors/getAllDoctors`);
  if (!response.ok) {
    throw new Error('Error fetching doctor data');
  }
  return await response.json();
};

export const getDoctorById = async (token, id) => {
  const response = await authFetch(token, `doctors/getDoctorById/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching doctor data');
  }
  return await response.json();
};
