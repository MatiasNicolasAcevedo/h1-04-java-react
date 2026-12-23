import { useCallback, useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import { createAppointment } from "../../../services/appointmentService";
import { activeAppointments } from "../../../utils/appointments";
import {
  appointmentTypes,
  daysOfWeek,
  formatHour,
  sortHours,
  translateAppointmentType,
  translateDay,
} from "../../../utils/hourMapping";
import Alert from "../../../helpers/atoms/Alert";
import Spinner from "../../../helpers/atoms/Spinner";
import SuccesModal from "../../Modals/SucessModal";
import checkImgSuccess from "../../../Assets/Imgs/checkImgSuccess.svg";
import DoctorHeader from "../DoctorHeader/DoctorHeader";

const optionStyle = (selected) =>
  `rounded-md border-2 w-32 text-center py-2 ${
    selected
      ? "bg-blue-500 text-white border-blue-500"
      : "border-blue-300 text-blue-400 bg-white"
  }`;

export default function CalendarDoctor() {
  const { authData, consultationPatient: patient, fetchDoctorById, fetchPatientById } =
    useContext(DoctorContext);
  const [doctor, setDoctor] = useState(null);
  const [busy, setBusy] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedHour, setSelectedHour] = useState(null);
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
        appointmentDay: selectedDay,
        appointmentHour: selectedHour,
        typeOfAppointment: type,
        appointmentDescription: "Consulta programada",
      });
      setBooked(true);
    } catch (err) {
      if (err.status === 409) {
        setError("Ese horario ya no está disponible. Elegí otro.");
        setSelectedDay(null);
        setSelectedHour(null);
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

  const workdays = daysOfWeek.filter((day) => doctor?.workdays?.includes(day));
  const freeHours = sortHours(doctor?.schedule || []).filter(
    (hour) =>
      !busy.some((appt) => appt.appointmentDay === selectedDay && appt.appointmentHour === hour)
  );

  return (
    <div className='flex flex-col'>
      <DoctorHeader text={"Proxima consulta"} />
      <h2 className='font-bold'>{patient.name}</h2>

      {doctor && (
        <>
          <label htmlFor='appointment-type' className='mt-5 font-medium'>
            Tipo de turno
          </label>
          <select
            id='appointment-type'
            value={type}
            onChange={(event) => setType(event.target.value)}
            className='mt-2 border-2 border-blue-300 bg-white rounded-md p-2'
          >
            {appointmentTypes.map((option) => (
              <option key={option} value={option}>
                {translateAppointmentType(option)}
              </option>
            ))}
          </select>

          <h3 className='mt-5 font-medium'>Día</h3>
          {workdays.length === 0 && <p>No tenés días de atención cargados.</p>}
          <div className='flex flex-wrap mt-2 gap-2'>
            {workdays.map((day) => (
              <button
                key={day}
                aria-pressed={selectedDay === day}
                className={optionStyle(selectedDay === day)}
                onClick={() => {
                  setSelectedDay(day);
                  setSelectedHour(null);
                }}
              >
                {translateDay(day)}
              </button>
            ))}
          </div>

          {selectedDay && (
            <>
              <h3 className='mt-5 font-medium'>Horario</h3>
              {freeHours.length === 0 && <p>No hay horarios libres para este día.</p>}
              <div className='flex flex-wrap mt-2 gap-2'>
                {freeHours.map((hour) => (
                  <button
                    key={hour}
                    aria-pressed={selectedHour === hour}
                    className={optionStyle(selectedHour === hour)}
                    onClick={() => setSelectedHour(hour)}
                  >
                    {formatHour(hour)}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {error && (
        <div className='mt-5'>
          <Alert type='error' message={error} />
        </div>
      )}

      {!doctor && (
        <button
          onClick={() => {
            setError(null);
            loadHours();
          }}
          className='start-consultation'
        >
          Reintentar
        </button>
      )}

      {selectedHour && (
        <button onClick={handleBook} disabled={isSaving} className='start-consultation'>
          {isSaving ? "Agendando..." : "Agendar"}
        </button>
      )}

      <SuccesModal
        show={booked}
        onClose={() => navigate("/query-completion", { replace: true })}
        check
        checkImg={checkImgSuccess}
        title='¡Turno agendado!'
        text={`${patient.name}: ${translateDay(selectedDay || "")}, ${formatHour(selectedHour)}`}
      />
    </div>
  );
}
