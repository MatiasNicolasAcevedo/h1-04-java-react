import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createAppointment, getAppointmentsByPatient } from "../../../../services/appointmentService";
import {
  appointmentTypes,
  formatHour,
  translateAppointmentType,
  translateSpecialty,
} from "../../../../utils/hourMapping";
import { activeAppointments } from "../../../../utils/appointments";
import { formatLongDate } from "../../../../utils/dates";
import Alert from "../../../../helpers/atoms/Alert";
import AppointmentPicker from "../../../../helpers/atoms/AppointmentPicker";
import SelectComponent from "../../../../helpers/atoms/SelectComponent";
import Spinner from "../../../../helpers/atoms/Spinner";
import checkImgSuccess from "../../../../Assets/Imgs/checkImgSuccess.svg";
import DoctorContext from "../../../../context/DoctorContext";
import SuccesModal from "../../../../Components/Modals/SucessModal";
import PatientHeader from "../../PatientHeader/PatientHeader";

const nothingChosen = { date: null, hour: null };

const NewTurn = () => {
  const { doctors, loading, error: doctorError, authData, fetchDoctorById } = useContext(DoctorContext);
  const [specialty, setSpecialty] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [type, setType] = useState("");
  const [availability, setAvailability] = useState(null);
  const [slot, setSlot] = useState(nothingChosen);
  const [error, setError] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [booked, setBooked] = useState(false);
  const lastRequest = useRef(0);
  const navigate = useNavigate();

  const token = authData?.token;
  const patientId = authData?.id;

  // Asks for the appointments every time: the ones in the context are from when the session started
  const loadAvailability = useCallback(async () => {
    const request = ++lastRequest.current; // An answer about the previous professional is ignored
    setAvailability(null);
    setSlot(nothingChosen);
    setLoadFailed(false);
    if (!doctorId) return;
    try {
      const [{ doctor }, patientAppointments] = await Promise.all([
        fetchDoctorById(doctorId),
        getAppointmentsByPatient(token, patientId),
      ]);
      if (request !== lastRequest.current) return;
      setAvailability({
        workdays: doctor.workdays,
        schedule: doctor.schedule,
        busy: activeAppointments([...doctor.appointments, ...patientAppointments]),
      });
    } catch (err) {
      if (request !== lastRequest.current) return;
      console.error(err);
      setLoadFailed(true);
    }
  }, [doctorId, token, patientId, fetchDoctorById]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  if (loading) return <Spinner />;
  if (doctorError)
    return <Alert type='error' message='No pudimos cargar los profesionales. Probá de nuevo en unos minutos.' />;

  const professionals = doctors?.doctors ?? [];
  const specialties = [...new Set(professionals.flatMap((doctor) => doctor.specialties))];
  const nameOf = ({ user }) => `${user.firstName} ${user.lastName}`;
  const chosenDoctor = professionals.find((doctor) => String(doctor.doctorId) === doctorId);

  const handleBook = async () => {
    setError(null);
    setIsSaving(true);
    try {
      await createAppointment(token, {
        doctorId: chosenDoctor.doctorId,
        patientId,
        appointmentDate: slot.date,
        appointmentHour: slot.hour,
        typeOfAppointment: type,
        appointmentDescription: "Consulta programada",
      });
      setBooked(true);
    } catch (err) {
      if (err.status === 409) {
        setError("Ese horario ya no está libre. Elegí otro.");
        loadAvailability();
      } else {
        setError("No pudimos agendar el turno. Probá de nuevo en unos minutos.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className='m-4 max-w-2xl md:mx-auto'>
      <PatientHeader text='Agendar un turno' color='#5A5555' />

      {/* What is being booked cannot change until the API answers */}
      <fieldset disabled={isSaving}>
        <div className='flex flex-col gap-4 bg-purpleTransparent p-4 rounded-2xl text-purple'>
          <SelectComponent
            name='specialty'
            label='Especialidad'
            value={specialty}
            onChange={(event) => {
              setSpecialty(event.target.value);
              setDoctorId("");
              setError(null);
            }}
          >
            {specialties.map((option) => (
              <option key={option} value={option}>
                {translateSpecialty(option)}
              </option>
            ))}
          </SelectComponent>
          <SelectComponent
            name='doctor'
            label='Profesional'
            value={doctorId}
            disabled={!specialty}
            onChange={(event) => {
              setDoctorId(event.target.value);
              setError(null);
            }}
          >
            {professionals
              .filter((doctor) => doctor.specialties.includes(specialty))
              .map((doctor) => (
                <option key={doctor.doctorId} value={doctor.doctorId}>
                  {nameOf(doctor)}
                </option>
              ))}
          </SelectComponent>
          <SelectComponent
            name='appointment-type'
            label='Tipo de turno'
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            {appointmentTypes.map((option) => (
              <option key={option} value={option}>
                {translateAppointmentType(option)}
              </option>
            ))}
          </SelectComponent>
        </div>

        <div className='mt-6'>
          {doctorId && !availability && !loadFailed && <p className='text-center'>Cargando horarios...</p>}
          {availability && (
            <AppointmentPicker
              theme='patient'
              availability={availability}
              date={slot.date}
              hour={slot.hour}
              onChange={(chosen) => {
                setSlot(chosen);
                setError(null);
              }}
            />
          )}
        </div>
      </fieldset>

      {(error || loadFailed) && (
        <div className='mt-5'>
          <Alert
            type='error'
            message={loadFailed ? "No pudimos cargar los horarios. Probá de nuevo en unos minutos." : error}
          />
        </div>
      )}
      {loadFailed && (
        <button className='mt-4 w-full py-3 rounded-xl bg-purpleClear text-white font-semibold' onClick={loadAvailability}>
          Reintentar
        </button>
      )}

      {slot.hour && (
        <div className='mt-6 mb-5'>
          <p className='text-center text-gray'>
            {nameOf(chosenDoctor)} · {formatLongDate(slot.date)}, {formatHour(slot.hour)}
          </p>
          {!type && <p className='mt-2 text-center text-gray'>Falta elegir el tipo de turno.</p>}
          <button
            className='mt-3 w-full py-3 rounded-xl bg-purpleClear text-white font-semibold disabled:opacity-50'
            onClick={handleBook}
            disabled={isSaving || !type}
          >
            {isSaving ? "Agendando..." : "Confirmar turno"}
          </button>
        </div>
      )}

      <SuccesModal
        checkImg={checkImgSuccess}
        title='¡Turno agendado!'
        text={`Te esperamos el ${formatLongDate(slot.date).toLowerCase()}, ${formatHour(slot.hour)}.`}
        show={booked}
        onClose={() => navigate("/view-turn")}
        check
      />
    </div>
  );
};

export default NewTurn;
