import { useCallback, useContext, useEffect, useState } from "react";
import DoctorContext from "../../../context/DoctorContext.jsx";
import { getAppointmentsByPatient } from "../../../services/appointmentService";
import { getImageById } from "../../../Assets/images";
import { nextAppointments } from "../../../utils/appointments";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import Tile from "../../../helpers/atoms/Tile";
import Turns from "../Turn/Turns";
import nutrition from "../../../Assets/Imgs/apple.svg";
import medication from "../../../Assets/Imgs/pill.svg";
import exercise from "../../../Assets/Imgs/running.svg";
import studies from "../../../Assets/Imgs/studyDoctor.svg";

const HomePatient = () => {
  const [name, setName] = useState("");
  const [appointments, setAppointments] = useState(null);
  const [failed, setFailed] = useState(false);
  const { authData, fetchPatientById } = useContext(DoctorContext);
  const token = authData?.token;
  const patientId = authData?.id;

  useEffect(() => {
    if (!patientId) return;
    fetchPatientById(patientId)
      .then(({ patient: { user } }) => setName(`${user.firstName} ${user.lastName}`))
      .catch((error) => console.error(error)); // The greeting works without the name
  }, [patientId, fetchPatientById]);

  const loadAppointments = useCallback(async () => {
    if (!token) return;
    setFailed(false);
    try {
      setAppointments(await getAppointmentsByPatient(token, patientId));
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }, [token, patientId]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const next = nextAppointments(appointments ?? []);

  return (
    <section className='max-w-2xl'>
      <div className='mb-8 flex items-center gap-4'>
        <img src={getImageById(patientId)} alt='' className='h-20 w-20 shrink-0 rounded-full object-cover' />
        <h1 className='text-2xl font-semibold text-gray-800'>¡Hola{name && ` ${name}`}!</h1>
      </div>

      <h2 className='mb-3 text-lg font-semibold text-gray-800'>Tu próximo turno</h2>
      {failed ? (
        <>
          <Alert type='error' message='No pudimos cargar tus turnos. Probá de nuevo en unos minutos.' />
          <Button variant='link' onClick={loadAppointments} className='mt-2'>
            Reintentar
          </Button>
        </>
      ) : !appointments ? (
        <p className='text-gray-600'>Cargando tus turnos...</p>
      ) : next.length > 0 ? (
        <div className='flex flex-col gap-3'>
          {next.map((appointment) => (
            <Turns
              key={appointment.appointmentId}
              doctor={appointment.fullnameDoctor}
              date={appointment.appointmentDate}
              time={appointment.appointmentHour}
              type={appointment.typeOfAppointment}
              href='/view-turn'
            />
          ))}
        </div>
      ) : (
        <div className='rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'>
          <p className='mb-4 text-gray-600'>No tenés turnos próximos.</p>
          <Button to='/new-turn'>Agendar turno</Button>
        </div>
      )}

      <h2 className='mb-3 mt-8 text-lg font-semibold text-gray-800'>Tu tratamiento</h2>
      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        <Tile label='Medicación' image={medication} tone='teal' to='/treatment-medication' />
        <Tile label='Estudios' image={studies} tone='purple' to='/treatment-studies' />
        <Tile label='Nutrición' image={nutrition} tone='pink' to='/treatment-nutrition' />
        <Tile label='Actividad física' image={exercise} tone='orange' to='/treatment-physical-activity' />
      </div>
    </section>
  );
};

export default HomePatient;
