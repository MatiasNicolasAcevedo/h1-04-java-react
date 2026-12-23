import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAppointmentById } from "../../../../services/appointmentService";
import { activeAppointments, isUpcoming, sortByDate } from "../../../../utils/appointments";
import { formatLongDate } from "../../../../utils/dates";
import MonthCalendar from "../../../../helpers/atoms/MonthCalendar";
import Turns from "../Turns";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import Spinner from "../../../../helpers/atoms/Spinner";
import PatientHeader from "../../PatientHeader/PatientHeader";

export default function TurnCalendar() {
  const [appointments, setAppointments] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const { authData } = useContext(DoctorContext);

  useEffect(() => {
    if (!authData) return;
    const fetchAppointments = async () => {
      try {
        const data = await getAppointmentById(authData.token, authData.id);
        setAppointments(sortByDate(activeAppointments(data)));
        setError(null);
      } catch (err) {
        console.error(err);
        setError("No pudimos cargar tus turnos. Probá de nuevo en unos minutos.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [authData]);

  if (loading) return <Spinner />;
  if (error) return <Alert type='error' message={error} />;

  const shown = appointments.filter((appointment) =>
    selectedDay ? appointment.appointmentDate === selectedDay : isUpcoming(appointment)
  );

  return (
    <div className='max-w-2xl'>
      <PatientHeader text='Turnos' />

      <MonthCalendar
        selected={selectedDay}
        onSelect={(day) => setSelectedDay(day === selectedDay ? null : day)}
        isEnabled={(day) => appointments.some(({ appointmentDate }) => appointmentDate === day)}
      />

      <div className='flex items-baseline justify-between mt-6 mb-3'>
        <h2 className='text-lg font-bold text-brand-dark'>
          {selectedDay ? formatLongDate(selectedDay) : "Próximos turnos"}
        </h2>
        {selectedDay && (
          <button className='text-sm font-semibold text-brand-dark' onClick={() => setSelectedDay(null)}>
            Ver los próximos
          </button>
        )}
      </div>
      <div className='flex flex-col gap-3'>
        {shown.map((appointment) => (
          <Turns
            key={appointment.appointmentId}
            doctor={appointment.fullnameDoctor}
            date={appointment.appointmentDate}
            time={appointment.appointmentHour}
            href='/view-turn'
            type={appointment.typeOfAppointment}
          />
        ))}
        {shown.length === 0 && <p className='text-center'>No tenés turnos próximos.</p>}
      </div>

      <Link
        to='/new-turn'
        className='block mt-8 mb-5 rounded-[10px] p-4 text-center font-semibold text-white bg-brand hover:bg-brand-dark'
      >
        Agendar turno
      </Link>
    </div>
  );
}
