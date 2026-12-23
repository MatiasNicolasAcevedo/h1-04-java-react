import { authFetch } from './api';

export const createAppointment = async (token, appointmentData) => {
  try {
    const response = await authFetch(token, `appointments/createAppointment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(appointmentData)
    });

    if (!response.ok) {
      const error = new Error('Error creating appointment');
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating appointment:', error);
    throw error;
  }
};

export const getAppointmentById = async (token, id) => {
  const response = await authFetch(token, `appointments/getByPatientId/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching doctor data');
  }
  return await response.json();
};

export const getAllAppointments = async (token) => {
  const response = await authFetch(token, `appointments/getAll`);
  if (!response.ok) {
    throw new Error('Error fetching the appointments');
  }
  return await response.json();
};

export const getAppointmentByDoctor = async (token, id) => {
  const response = await authFetch(token, `appointments/getByDoctorId/${id}`);
  if (!response.ok) {
    throw new Error('Error fetching doctor data');
  }
  return await response.json();
};

export const getAppointmentsByPatient = async (token, patientId) => {
  const response = await authFetch(token, `appointments/getByPatientId/${patientId}`);
  if (!response.ok) {
    throw new Error('Error fetching patient appointments');
  }
  return await response.json();
};


export const deactivateAppointment = async (token, appointmentId) => {
  try {
    const response = await authFetch(token, `appointments/deactivateAppointment/${appointmentId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const error = new Error('Error deactivating appointment');
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error('Error deactivating appointment:', error);
    throw error;
  }
};

export const updateAppointment = async (token, appointmentId, appointmentData) => {
  const response = await authFetch(token, `appointments/updateAppointment/${appointmentId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(appointmentData)
  });
  if (!response.ok) {
    const error = new Error('Error updating the appointment');
    error.status = response.status;
    throw error;
  }
  return await response.json();
};

export const attendAppointment = async (token, appointmentId) => {
  const response = await authFetch(token, `appointments/attendAppointment/${appointmentId}`, { method: 'PUT' });
  if (!response.ok) {
    const error = new Error('Error marking the appointment as attended');
    error.status = response.status;
    throw error;
  }
  return await response.json();
};
