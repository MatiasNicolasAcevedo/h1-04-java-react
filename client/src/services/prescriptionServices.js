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

// What was already created for each signed page, by its key in the history of the browser.
// In sessionStorage because the page can be reloaded, or left and opened again with Back and Forward.
const progressKey = (pageKey) => `prescription:${pageKey}`;
const readProgress = (pageKey) => JSON.parse(sessionStorage.getItem(progressKey(pageKey))) || {};
const updateProgress = (pageKey, step) =>
  sessionStorage.setItem(progressKey(pageKey), JSON.stringify({ ...readProgress(pageKey), ...step }));

export const isPrescriptionSaved = (pageKey) => Boolean(readProgress(pageKey).saved);

// The API links a prescription to a patient through one of their treatments, in up to three requests.
// A retry from the same page goes on where the previous one failed.
const createAndLink = async (token, pageKey, { patientId, treatment, prescription }) => {
  let { prescriptionId, treatmentId = treatment.id } = readProgress(pageKey);

  if (!prescriptionId) {
    const created = await send(token, 'POST', `medical-prescriptions/createMedicalPrescription`, prescription);
    prescriptionId = created.id;
    updateProgress(pageKey, { prescriptionId });
  }

  if (!treatmentId) {
    const { treatmentName, indications } = treatment;
    const created = await send(token, 'POST', `treatments/addTreatmentToPatient`, { patientId, treatmentName, indications });
    treatmentId = created.treatment.id;
    updateProgress(pageKey, { treatmentId });
  }

  try {
    await send(token, 'PUT', `treatments/addMedicalPrescription/${treatmentId}`, { medicalPrescriptionId: prescriptionId });
  } catch (error) {
    // Already linked: an earlier try did it, but its answer never arrived
    if (error.status !== 409) throw error;
  }
  updateProgress(pageKey, { saved: true });
};

const inProgress = new Map();

// Signing again before the first one ends waits for it instead of saving twice
export const savePrescription = (token, pageKey, data) => {
  if (!inProgress.has(pageKey)) {
    inProgress.set(pageKey, createAndLink(token, pageKey, data).finally(() => inProgress.delete(pageKey)));
  }
  return inProgress.get(pageKey);
};
