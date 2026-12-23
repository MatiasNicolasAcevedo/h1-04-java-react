import { authFetch } from './api';

const read = async (token, path) => {
  const response = await authFetch(token, path);
  if (!response.ok) {
    throw new Error(`Error in ${path}`);
  }
  return await response.json();
};

// An error without status means that the answer never arrived: it may be saved or not
const create = async (token, path, body) => {
  const response = await authFetch(token, path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const { message } = await response.json().catch(() => ({}));
    const error = new Error(message || `Error in ${path}`);
    error.status = response.status;
    throw error;
  }
};

export const getAllPatients = async (token) => (await read(token, 'patients/getAllPatients')).patients;

// With the email and the document, which only an admin receives
export const getAllDoctors = async (token) => (await read(token, 'doctors/getAllDoctors')).doctors;

export const getActiveFinanciers = async (token) =>
  (await read(token, 'financiers/getAllFinanciers')).filter(({ isActive }) => isActive !== false);

export const getUserById = async (token, id) => (await read(token, `users/getUserById/${id}`)).user;

// The API sends the initial password to the email of the new person
export const createPatient = (token, patient) => create(token, 'patients/create', patient);
export const createDoctor = (token, doctor) => create(token, 'doctors/create', doctor);
