import { useCallback, useContext, useEffect, useState } from "react";
import DoctorContext from "../context/DoctorContext";
import { activeAppointments } from "../utils/appointments";

// What the doctor needs to give an hour to a patient: when they work, and what each of them has already taken.
// `doctor` is null when it could not be loaded; `setError` gets the message.
const useBookingHours = (patientId, setError) => {
  const { authData, fetchDoctorById, fetchPatientById } = useContext(DoctorContext);
  const [doctor, setDoctor] = useState(null);
  const [busy, setBusy] = useState([]);
  const [loading, setLoading] = useState(true);
  const doctorId = authData?.id;

  const loadHours = useCallback(async () => {
    if (!doctorId || !patientId) return;
    setLoading(true);
    try {
      // The record of the patient has the appointments with every doctor
      const [doctorData, patientData] = await Promise.all([
        fetchDoctorById(doctorId),
        fetchPatientById(patientId),
      ]);
      setDoctor(doctorData.doctor);
      setBusy(
        activeAppointments([
          ...doctorData.doctor.appointments,
          ...patientData.patient.appointments,
        ])
      );
    } catch (err) {
      console.error(err);
      setDoctor(null);
      setError("No pudimos cargar tus horarios. Probá de nuevo en unos minutos.");
    } finally {
      setLoading(false);
    }
  }, [doctorId, patientId, setError, fetchDoctorById, fetchPatientById]);

  useEffect(() => {
    loadHours();
  }, [loadHours]);

  return { doctor, busy, loading, loadHours };
};

export default useBookingHours;
