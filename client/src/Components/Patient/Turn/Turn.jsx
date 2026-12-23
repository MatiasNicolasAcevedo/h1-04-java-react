import { useContext, useEffect, useState } from "react";
import { getAppointmentById, deactivateAppointment } from "../../../services/appointmentService";
import { activeAppointments, isUpcoming, sortByDate } from "../../../utils/appointments";
import { formatLongDate } from "../../../utils/dates";
import { formatHour } from "../../../utils/hourMapping";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import Spinner from "../../../helpers/atoms/Spinner";
import DoctorContext from "../../../context/DoctorContext";
import Turns from "./Turns.jsx";
import checkImgError from "../../../Assets/Imgs/checkImgError.svg";
import SuccesModal from "../../../Components/Modals/SucessModal";
import PatientHeader from "../PatientHeader/PatientHeader.jsx";

const Turn = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toCancel, setToCancel] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState(null);

  const { authData } = useContext(DoctorContext);

  useEffect(() => {
    if (!authData) return;
    const loadAppointments = async () => {
      try {
        const data = await getAppointmentById(authData.token, authData.id);
        setAppointments(sortByDate(activeAppointments(data)));
        setError(null);
      } catch (error) {
        console.error(error);
        setError("No pudimos cargar tus turnos. Probá de nuevo en unos minutos.");
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [authData]);

  const handleCancel = async () => {
    if (isCancelling) return;
    const { appointmentId } = toCancel;
    setIsCancelling(true);
    try {
      await deactivateAppointment(authData.token, appointmentId);
      setAppointments((prev) => prev.filter((appointment) => appointment.appointmentId !== appointmentId));
      setError(null);
      setCancelled(true);
    } catch (error) {
      setError(
        error.status === 409
          ? "Este turno ya fue atendido, no se puede cancelar."
          : "No pudimos cancelar el turno. Probá de nuevo en unos minutos."
      );
    } finally {
      setIsCancelling(false);
      setToCancel(null);
    }
  };

  if (loading) return <Spinner />;

  const upcoming = appointments.filter(isUpcoming);
  const previous = appointments.filter((appointment) => !isUpcoming(appointment)).reverse();

  const list = (items, canCancel) => (
    <ul className='flex flex-col gap-3'>
      {items.map((appointment) => (
        <li key={appointment.appointmentId}>
          <Turns
            doctor={appointment.fullnameDoctor}
            date={appointment.appointmentDate}
            time={appointment.appointmentHour}
            type={appointment.typeOfAppointment}
            status={appointment.status}
          >
            {canCancel && (
              <button
                type='button'
                className='-mb-2 ml-11 mt-1 min-h-10 rounded-[10px] px-3 font-semibold text-red-700 hover:bg-red-50'
                onClick={() => setToCancel(appointment)}
              >
                Cancelar turno
              </button>
            )}
          </Turns>
        </li>
      ))}
    </ul>
  );

  return (
    <section className='max-w-2xl'>
      <PatientHeader text='Mis turnos' />

      {error && <Alert type='error' message={error} />}
      {(!error || appointments.length > 0) && (
        <>
          <h2 className='mt-4 mb-3 text-lg font-semibold text-gray-800'>Próximos</h2>
          {upcoming.length > 0 ? list(upcoming, true) : <p className='text-gray-600'>No tenés turnos próximos.</p>}
          {previous.length > 0 && (
            <>
              <h2 className='mt-8 mb-3 text-lg font-semibold text-gray-800'>Anteriores</h2>
              {list(previous, false)}
            </>
          )}
        </>
      )}
      <Button to='/new-turn' className='mt-8'>
        Agendar turno
      </Button>

      <SuccesModal
        checkImg={checkImgError}
        title='¿Cancelar el turno?'
        text={
          toCancel &&
          `${formatLongDate(toCancel.appointmentDate)}, ${formatHour(toCancel.appointmentHour)}, con ${toCancel.fullnameDoctor}.`
        }
        show={toCancel !== null}
        viewButtons={true}
        confirm={handleCancel}
        onClose={() => setToCancel(null)}
        check
      />
      <SuccesModal
        checkImg={checkImgError}
        title='Turno cancelado'
        text='Si lo necesitás, podés pedir otro cuando quieras.'
        show={cancelled}
        onClose={() => setCancelled(false)}
        check
      />
    </section>
  );
};

export default Turn;
