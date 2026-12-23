import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAppointmentById } from "../../../../services/appointmentService";
import { activeAppointments } from "../../../../utils/appointments";
import { translateDay } from "../../../../utils/hourMapping";
import Calendar from "../../../../helpers/atoms/Calendar";
import Turns from "../Turns";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import Spinner from "../../../../helpers/atoms/Spinner";
import PatientHeader from "../../PatientHeader/PatientHeader";

export default function TurnCalendar() {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);

  const { authData } = useContext(DoctorContext);

  useEffect(() => {
    if (authData) {
      setAuthLoading(false);
    }
  }, [authData]);

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!authLoading) {
        try {
          const data = await getAppointmentById(authData.token, authData.id);
          setAppointments(activeAppointments(data));
        } catch (err) {
          console.error(err);
          setError('No pudimos cargar tus turnos. Probá de nuevo en unos minutos.');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchAppointments();
  }, [authLoading, authData]);

  if (loading || authLoading) return <Spinner/>;
  if (error) return <Alert type='error' message={error} />;

  // Group appointments by day
  const groupedAppointments = appointments.reduce((acc, appointment) => {
    const { appointmentDay } = appointment;
    if (!acc[appointmentDay]) {
      acc[appointmentDay] = [];
    }
    acc[appointmentDay].push(appointment);
    return acc;
  }, {});

  return (
    <div className='mt-0 flex flex-col'>
      <PatientHeader text="Turnos" color="#5A5555"  />
      
      <Calendar bgColor="#8163B033" />
      
      { Object.keys(groupedAppointments).length > 0 ? (
        Object.keys(groupedAppointments).map((day) => (
          <div key={day} className='mb-6'>
            <h3 className='text-lg ml-4 text-blackClear mb-2'>
              {translateDay(day)}...
            </h3>
            { groupedAppointments[day].map((appointment) => (
              <Turns
                key={appointment.appointmentId}
                doctor={appointment.fullnameDoctor}
                time={appointment.appointmentHour}
                href={"/view-turn"}
                type={appointment.typeOfAppointment}
              />
            )) }
          </div>
        ))
      ) : (
        <p className="text-center mt-5">No tenés turnos agendados.</p>
      ) }
      
      <button className='rounded-xl mb-5 mt-5 flex w-[90%] justify-center items-center p-4 border-1 font-bold text-white m-auto' style={{backgroundColor:"#8163B0"}}>
        <Link to="/new-turn">Agendar Turno</Link>
      </button>
    </div>
  );
}