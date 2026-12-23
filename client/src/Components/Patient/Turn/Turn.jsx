import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAppointmentById, deactivateAppointment } from "../../../services/appointmentService";
import { activeAppointments, isUpcoming, sortByDate } from "../../../utils/appointments";
import { formatLongDate } from "../../../utils/dates";
import { formatHour } from "../../../utils/hourMapping";
import Alert from "../../../helpers/atoms/Alert";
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
          />
          {canCancel && (
            <button
              className='mt-1 px-4 py-2 text-sm font-semibold text-red-700'
              onClick={() => setToCancel(appointment)}
            >
              Cancelar turno
            </button>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <section className='m-4 max-w-2xl md:mx-auto'>
      <PatientHeader text='Mis turnos' color='#5A5555' />

      {error && <Alert type='error' message={error} />}
      {(!error || appointments.length > 0) && (
        <>
          <h2 className='mt-4 mb-3 text-lg font-bold text-purple'>Próximos</h2>
          {upcoming.length > 0 ? list(upcoming, true) : <p>No tenés turnos próximos.</p>}
          {previous.length > 0 && (
            <>
              <h2 className='mt-8 mb-3 text-lg font-bold text-purple'>Anteriores</h2>
              {list(previous, false)}
            </>
          )}
        </>
      )}
      <Link
        to='/new-turn'
        className='block mt-8 mb-5 rounded-xl p-4 text-center font-semibold text-white bg-purpleClear'
      >
        Agendar turno
      </Link>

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
