import { useCallback, useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import { createAppointment } from "../../../services/appointmentService";
import { activeAppointments } from "../../../utils/appointments";
import { formatLongDate } from "../../../utils/dates";
import { appointmentTypes, formatHour, translateAppointmentType } from "../../../utils/hourMapping";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import AppointmentPicker from "../../../helpers/atoms/AppointmentPicker";
import Spinner from "../../../helpers/atoms/Spinner";
import { FIELD_STYLE, LABEL_STYLE } from "../../../helpers/atoms/fieldStyle";
import SuccesModal from "../../Modals/SucessModal";
import checkImgSuccess from "../../../Assets/Imgs/checkImgSuccess.svg";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";

export default function CalendarDoctor() {
  const { authData, consultationPatient: patient, fetchDoctorById, fetchPatientById } =
    useContext(DoctorContext);
  const [doctor, setDoctor] = useState(null);
  const [busy, setBusy] = useState([]);
  const [date, setDate] = useState(null);
  const [hour, setHour] = useState(null);
  const [type, setType] = useState("FOLLOW_UP");
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [booked, setBooked] = useState(false);
  const navigate = useNavigate();

  const doctorId = authData?.id;
  const patientId = patient?.id;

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
  }, [doctorId, patientId, fetchDoctorById, fetchPatientById]);

  useEffect(() => {
    loadHours();
  }, [loadHours]);

  const handleBook = async () => {
    setError(null);
    setIsSaving(true);
    try {
      await createAppointment(authData.token, {
        doctorId,
        patientId,
        appointmentDate: date,
        appointmentHour: hour,
        typeOfAppointment: type,
        appointmentDescription: "Consulta programada",
      });
      setBooked(true);
    } catch (err) {
      if (err.status === 409) {
        setError("Ese horario ya no está disponible. Elegí otro.");
        setDate(null);
        setHour(null);
        loadHours();
      } else {
        setError("No pudimos agendar el turno. Probá de nuevo en unos minutos.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Opened by its address or after a reload, there is no patient to give the appointment to
  if (!patient) return <Navigate to='/doctorPatient' replace />;
  if (loading) return <Spinner />;

  return (
    <div className='flex flex-col'>
      <DoctorHeader text={"Próxima consulta"} />
      <PatientBanner patient={patient} />

      {doctor && (
        <fieldset disabled={isSaving} className='flex flex-col'>
          <label htmlFor='appointment-type' className={LABEL_STYLE}>
            Tipo de turno
          </label>
          <select
            id='appointment-type'
            value={type}
            onChange={(event) => setType(event.target.value)}
            className={FIELD_STYLE}
          >
            {appointmentTypes.map((option) => (
              <option key={option} value={option}>
                {translateAppointmentType(option)}
              </option>
            ))}
          </select>

          <div className='mt-5'>
            <AppointmentPicker
              availability={{ workdays: doctor.workdays, schedule: doctor.schedule, busy }}
              date={date}
              hour={hour}
              onChange={(chosen) => {
                setDate(chosen.date);
                setHour(chosen.hour);
                setError(null);
              }}
            />
          </div>
        </fieldset>
      )}

      {error && (
        <div className='mt-5'>
          <Alert type='error' message={error} />
        </div>
      )}

      {!doctor && (
        <Button
          onClick={() => {
            setError(null);
            loadHours();
          }}
          className='mt-5'
        >
          Reintentar
        </Button>
      )}

      {hour && (
        <Button onClick={handleBook} disabled={isSaving} className='mt-6'>
          {isSaving ? "Agendando..." : "Agendar"}
        </Button>
      )}

      <SuccesModal
        show={booked}
        onClose={() => navigate("/query-completion", { replace: true })}
        check
        checkImg={checkImgSuccess}
        title='¡Turno agendado!'
        text={`${patient.name}: ${formatLongDate(date).toLowerCase()}, ${formatHour(hour)}`}
      />
    </div>
  );
}
