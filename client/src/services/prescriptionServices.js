import { authFetch } from './api';

const send = async (token, method, path, body) => {
  const response = await authFetch(token, path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = new Error(`Error in ${path}`);
    error.status = response.status;
    throw error;
  }
  return await response.json();
};

export const getMedications = async (token) => {
  const response = await authFetch(token, `medications/getAllMedications`);
  if (!response.ok) {
    throw new Error('Error fetching medications');
  }
  return await response.json();
};

// The API links a prescription to a patient through one of their treatments, in up to three requests.
// `progress` remembers what was already created, so a retry with the same object does not create it again.
export const savePrescription = async (token, { patientId, treatment, prescription }, progress) => {
  if (!progress.prescriptionId) {
    const created = await send(token, 'POST', `medical-prescriptions/createMedicalPrescription`, prescription);
    progress.prescriptionId = created.id;
  }

  let treatmentId = treatment.id ?? progress.treatmentId;
  if (!treatmentId) {
    const { treatmentName, indications } = treatment;
    const created = await send(token, 'POST', `treatments/addTreatmentToPatient`, { patientId, treatmentName, indications });
    treatmentId = progress.treatmentId = created.treatment.id;
  }

  try {
    await send(token, 'PUT', `treatments/addMedicalPrescription/${treatmentId}`, {
      medicalPrescriptionId: progress.prescriptionId,
    });
  } catch (error) {
    // Already linked: an earlier try did it, but its answer never arrived
    if (error.status !== 409) throw error;
  }
};
