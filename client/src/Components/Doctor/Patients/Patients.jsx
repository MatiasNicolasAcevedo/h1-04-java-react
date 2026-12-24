import { useContext, useEffect, useState } from "react";
import CardPatient from "../../../helpers/atoms/CardPatient";
import DoctorContext from "../../../context/DoctorContext";
import Alert from "../../../helpers/atoms/Alert";
import WeekAgenda from "../../../helpers/atoms/WeekAgenda";
import { activeAppointments, sortByDate } from "../../../utils/appointments";
import { getAppointmentByDoctor } from "../../../services/appointmentService";
import Spinner from "../../../helpers/atoms/Spinner";

const CalendarPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const { authData } = useContext(DoctorContext);

  useEffect(() => {
    if (!authData) return;
    const fetchAppointments = async () => {
      try {
        const data = await getAppointmentByDoctor(authData.token, authData.id);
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

  const renderContent = () => {
    if (loading) return <Spinner />;
    if (error) return <Alert type='error' message={error} />;
    return (
      <WeekAgenda
        appointments={appointments}
        emptyMessage='No tenés turnos este día.'
        renderAppointment={(appointment) => (
          <CardPatient
            key={appointment.appointmentId}
            appointmentId={appointment.appointmentId}
            id={appointment.patientId}
            time={appointment.appointmentHour}
            name={appointment.fullnamePatient}
            description={appointment.typeOfAppointment}
            reason={appointment.appointmentDescription}
            date={appointment.appointmentDate}
            status={appointment.status}
          />
        )}
      />
    );
  };

  return (
    <section>
      <h1 className='sr-only'>Turnos</h1>
      {renderContent()}
    </section>
  );
};

export default CalendarPage;
