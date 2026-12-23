import { useContext, useEffect, useState } from "react";
import DoctorContext from "../../context/DoctorContext";
import Alert from "../../helpers/atoms/Alert";
import AppointmentStatus from "../../helpers/atoms/AppointmentStatus";
import Spinner from "../../helpers/atoms/Spinner";
import WeekAgenda from "../../helpers/atoms/WeekAgenda";
import { getAllAppointments } from "../../services/appointmentService";
import { activeAppointments, sortByDate } from "../../utils/appointments";
import { formatHour, translateAppointmentType } from "../../utils/hourMapping";

// By id: two doctors can have the same name
const doctorsOf = (appointments) => {
  const names = new Map(appointments.map(({ doctorId, fullnameDoctor }) => [doctorId, fullnameDoctor]));
  return [...names].sort(([, a], [, b]) => a.localeCompare(b, "es"));
};

const Appointments = () => {
  const { authData } = useContext(DoctorContext);
  const [appointments, setAppointments] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authData) return;
    const fetchAppointments = async () => {
      try {
        const data = await getAllAppointments(authData.token);
        setAppointments(sortByDate(activeAppointments(data)));
        setError(null);
      } catch (err) {
        console.error(err);
        setError("No pudimos cargar los turnos. Probá de nuevo en unos minutos.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [authData]);

  const renderAppointment = (appointment) => (
    <article
      key={appointment.appointmentId}
      className='flex gap-3 mb-2 p-4 bg-white rounded-[10px] border border-gray-200'
    >
      <p className='w-20 shrink-0 font-semibold text-brand'>{formatHour(appointment.appointmentHour)}</p>
      <div className='min-w-0 flex-1 break-words text-gray-800'>
        <div className='flex flex-wrap items-start justify-between gap-2'>
          <h4 className='font-semibold'>{appointment.fullnamePatient}</h4>
          <AppointmentStatus status={appointment.status} date={appointment.appointmentDate} />
        </div>
        <p className='text-sm'>Con {appointment.fullnameDoctor}</p>
        <p className='text-sm text-gray-600'>{translateAppointmentType(appointment.typeOfAppointment)}</p>
        {appointment.appointmentDescription && (
          <p className='mt-1 text-sm text-gray-600'>{appointment.appointmentDescription}</p>
        )}
      </div>
    </article>
  );

  const renderContent = () => {
    if (loading) return <Spinner />;
    if (error) return <Alert type='error' message={error} />;
    return (
      <>
        <label className='block mb-4 text-sm font-semibold text-gray-800'>
          Médico
          <select
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            className='block w-full h-11 mt-1 px-3 bg-white font-normal border border-gray-300 rounded-[10px]'
          >
            <option value=''>Todos</option>
            {doctorsOf(appointments).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>
        <WeekAgenda
          appointments={
            doctorId ? appointments.filter((appointment) => String(appointment.doctorId) === doctorId) : appointments
          }
          renderAppointment={renderAppointment}
          emptyMessage='No hay turnos este día.'
        />
      </>
    );
  };

  return (
    <div className='p-4 mx-auto max-w-3xl font-roboto'>
      <h2 className='text-xl font-semibold mb-4 pl-8 md:pl-0'>Turnos</h2>
      {renderContent()}
    </div>
  );
};

export default Appointments;
