import { useContext, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiCalendar, FiClock } from "react-icons/fi";
import DoctorContext from "../../../context/DoctorContext";
import Button from "../../../helpers/atoms/Button";
import { formatLongDate, today } from "../../../utils/dates";
import { formatHour, translateAppointmentType } from "../../../utils/hourMapping";
import SuccesModal from "../../Modals/SucessModal";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";
import Reschedule from "./Reschedule";

const CARD = "mb-5 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm";

const PreviousConsultation = () => {
  const location = useLocation();
  const { patient } = location.state || {};
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduled, setRescheduled] = useState(false);

  const { fetchPatientById, authData } = useContext(DoctorContext);
  const [treatments, setTreatments] = useState([]);
  const patientId = patient?.id;

  useEffect(() => {
    const loadTreatments = async () => {
      if (authData && patientId) {
        try {
          const data = await fetchPatientById(patientId);
          setTreatments((data.patient.treatments ?? []).filter(({ active }) => active));
        } catch (error) {
          setTreatments([]);
          console.error(error);
        }
      }
    };

    loadTreatments();
  }, [authData, patientId, fetchPatientById]);

  const navigate = useNavigate();

  // The page takes the appointment from its address: going back or reloading must not bring the old date
  const handleRescheduled = ({ date, hour }) => {
    navigate("/previous-consultation", { replace: true, state: { patient: { ...patient, date, time: hour } } });
    setIsRescheduling(false);
    setRescheduled(true);
  };

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/doctorPatient' replace />;

  const isAttended = patient.status === "ATTENDED";
  // An appointment cannot be attended before its date
  const canStart = !isAttended && !(patient.date > today());

  return (
    <div>
      <DoctorHeader text={isRescheduling ? "Reagendar turno" : "Pre-Consulta"} />
      <PatientBanner patient={patient} detail={translateAppointmentType(patient.description)} />

      <section className={CARD}>
        {isRescheduling && <h3 className='mb-2 font-semibold text-gray-800'>Turno actual</h3>}
        <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
          <div className='flex flex-wrap gap-x-5 gap-y-2 text-gray-800'>
            <p className='flex items-center gap-2'>
              <FiCalendar className='text-brand' aria-hidden='true' />
              {formatLongDate(patient.date)}
            </p>
            <p className='flex items-center gap-2'>
              <FiClock className='text-brand' aria-hidden='true' />
              {formatHour(patient.time)}
            </p>
          </div>
          {!isAttended && !isRescheduling && (
            <Button variant='link' onClick={() => setIsRescheduling(true)}>
              Reagendar
            </Button>
          )}
        </div>
      </section>

      {isRescheduling ? (
        <Reschedule
          appointmentId={patient.appointmentId}
          patientId={patient.id}
          onDone={handleRescheduled}
          onCancel={() => setIsRescheduling(false)}
        />
      ) : (
        <>
          <section className={CARD}>
            <h3 className='mb-2 font-semibold text-gray-800'>Motivo del turno</h3>
            <p className='text-gray-700'>{patient.reason || "Sin aclarar."}</p>
          </section>
          {treatments.length > 0 && (
            <section className={CARD}>
              <h3 className='mb-2 font-semibold text-gray-800'>Tratamientos activos</h3>
              <ul className='flex flex-col gap-2 text-gray-700'>
                {treatments.map(({ id, treatmentName, indications }) => (
                  <li key={id}>
                    <span className='font-medium'>{treatmentName}</span>
                    {indications && <span className='block text-sm text-gray-600'>{indications}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className='flex flex-col gap-3'>
            <Button variant='secondary' to='/medicalHistory' state={{ patient }}>
              Historia clínica
            </Button>
            {canStart ? (
              <Button onClick={() => navigate("/consultation", { state: { patient } })}>Iniciar consulta</Button>
            ) : (
              <p className='mt-2 text-center text-gray-600'>
                {isAttended
                  ? "Ya atendiste este turno."
                  : `Vas a poder iniciar la consulta el ${formatLongDate(patient.date).toLowerCase()}.`}
              </p>
            )}
          </div>
        </>
      )}

      <SuccesModal
        show={rescheduled}
        onClose={() => setRescheduled(false)}
        title='¡Turno reagendado!'
        text={`${patient.name}: ${formatLongDate(patient.date).toLowerCase()}, ${formatHour(patient.time)}. Avisale el cambio: la app todavía no manda avisos.`}
      />
    </div>
  );
};

export default PreviousConsultation;
