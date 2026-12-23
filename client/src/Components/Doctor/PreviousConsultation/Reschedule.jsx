import { useContext, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../context/DoctorContext";
import Alert from "../../../helpers/atoms/Alert";
import AppointmentPicker from "../../../helpers/atoms/AppointmentPicker";
import Button from "../../../helpers/atoms/Button";
import Spinner from "../../../helpers/atoms/Spinner";
import useBookingHours from "../../../hooks/useBookingHours";
import { updateAppointment } from "../../../services/appointmentService";

const NO_LONGER_PENDING = "Este turno ya no se puede reagendar: lo cancelaron o ya fue atendido.";

// Chooses another date and hour for an appointment of the doctor
const Reschedule = ({ appointmentId, patientId, onDone, onCancel }) => {
  const { authData } = useContext(DoctorContext);
  const [chosen, setChosen] = useState({ date: null, hour: null });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const { doctor, busy, loading, loadHours } = useBookingHours(patientId, setError);

  const isOpen = useRef(false);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const appointment = doctor?.appointments.find((one) => one.appointmentId === appointmentId);
  const isPending = appointment?.status === "SCHEDULED";
  const isNoLongerPending = Boolean(doctor) && !isPending;

  const handleSave = async () => {
    setError(null);
    setIsSaving(true);
    try {
      const { status } = await updateAppointment(authData.token, appointmentId, {
        doctorId: authData.id,
        patientId,
        appointmentDate: chosen.date,
        appointmentHour: chosen.hour,
        typeOfAppointment: appointment.typeOfAppointment,
        appointmentDescription: appointment.appointmentDescription,
      });
      // Who left while it was being saved must not be brought back
      if (!isOpen.current) return;
      // The API also accepts changes to a cancelled one, which stays cancelled
      if (status === "SCHEDULED") onDone(chosen);
      else loadHours();
    } catch (err) {
      console.error(err);
      if (err.status === 409) {
        setError("Ese horario ya no está disponible. Elegí otro.");
        setChosen({ date: null, hour: null });
        loadHours();
      } else {
        setError("No pudimos reagendar el turno. Probá de nuevo en unos minutos.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <Spinner />;

  const message = isNoLongerPending ? NO_LONGER_PENDING : error;

  return (
    <section aria-label='Reagendar el turno' className='flex flex-col gap-5'>
      {isPending && (
        <fieldset disabled={isSaving}>
          <AppointmentPicker
            availability={{ workdays: doctor.workdays, schedule: doctor.schedule, busy }}
            date={chosen.date}
            hour={chosen.hour}
            onChange={(choice) => {
              setChosen(choice);
              setError(null);
            }}
          />
        </fieldset>
      )}

      {message && <Alert type='error' message={message} />}

      <div className='flex flex-col gap-3'>
        {!doctor && (
          <Button
            onClick={() => {
              setError(null);
              loadHours();
            }}
          >
            Reintentar
          </Button>
        )}
        {isPending && chosen.hour && (
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Guardando..." : "Confirmar el cambio"}
          </Button>
        )}
        {isNoLongerPending ? (
          <Button to='/doctorPatient'>Volver a la agenda</Button>
        ) : (
          <Button variant='secondary' onClick={onCancel} disabled={isSaving}>
            Dejarlo como está
          </Button>
        )}
      </div>
    </section>
  );
};

Reschedule.propTypes = {
  appointmentId: PropTypes.number.isRequired,
  patientId: PropTypes.number.isRequired,
  onDone: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default Reschedule;
