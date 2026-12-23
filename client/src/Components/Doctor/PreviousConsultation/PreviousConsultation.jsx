import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import profileDoctor from "../../../Assets/Imgs/profileDoctor.png";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import "./previousConsultation.css";
import {
  formatHour,
  translateAppointmentType,
} from "../../../utils/hourMapping";
import { formatLongDate, today } from "../../../utils/dates";
import SuccesModal from "../../Modals/SucessModal";
import DoctorContext from "../../../context/DoctorContext";
import { useContext, useEffect, useState } from "react";

const PreviousConsultation = () => {
  const location = useLocation();
  const { patient } = location.state || {};
  const [showVerificando, setShowVerificando] = useState(false);

  const { fetchPatientById, authData } = useContext(DoctorContext);
  const [patientData, setPatientData] = useState([]);

  useEffect(() => {
    const loadPatientData = async () => {
      if (authData && patient) {
        try {
          const data = await fetchPatientById(patient.id);
          setPatientData(data.patient.treatments ?? []);
        } catch (error) {
          setPatientData([]);
          console.log(error);
        }
      }
    };

    loadPatientData();
  }, [authData, patient, fetchPatientById]);

  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/consultation", { state: { patient: patient } });
  };

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/doctorPatient' replace />;

  // An appointment cannot be attended before its date
  const canStart = patient.status !== "ATTENDED" && !(patient.date > today());

  return (
    <div className='previous-consultation flex flex-col justify-between h-full'>
      <div>
        <DoctorHeader text={"Pre-Consulta"} />

        <section className='boxCotent bg-white'>
          <div className='header'>
            <div>
              <img
                src={patient?.image || profileDoctor} // Usa la imagen pasada desde CardPatient
                alt={patient?.fullnamePatient || "Doctor"}
              />
            </div>
            <div className='detailsHeader'>
              <h2>{patient?.name || "Nombre del Doctor"}</h2>
              <p className='text-[#5A5555]'>
                {translateAppointmentType(patient?.description) ||
                  "Descripción de la consulta"}
              </p>
            </div>
          </div>
          <div>
            <div className='appointment-info'>
              <p>{formatLongDate(patient?.date) || "Fecha de la consulta"}</p>
              <p>{formatHour(patient?.time) || "Hora de la consulta"}</p>
            </div>
            <div className='flex justify-between '>
              <button
                className='text-blueColor font-bold'
                onClick={() => setShowVerificando(true)}
              >
                Reagendar
              </button>
            </div>
          </div>
        </section>

        <section className='boxCotent min-h-40  bg-white'>
          <div className=''>
            <h4 className={"font-bold mb-2"}>Motivo de la cita</h4>
          </div>

          <div className=''>
            <>
              {patientData.map((treatment, index) => (
                <p key={index}>{treatment.indications}.</p>
              ))}
              {patientData.map((treatment, index) => (
                <p key={index}>{treatment.treatmentName}.</p>
              ))}
            </>
          </div>
        </section>
      </div>
      <div>
        <div className='footer-buttons  '>
          <Link
            to='/medicalHistory'
            state={{ patient }}
            className='A text-center'
          >
            Historia clínica
          </Link>
        </div>

        {canStart ? (
          <button onClick={handleClick} className='start-consultation'>
            Iniciar consulta
          </button>
        ) : (
          <p className='mt-5 text-center text-gray-600'>
            {patient.status === "ATTENDED"
              ? "Ya atendiste este turno."
              : `Vas a poder iniciar la consulta el ${formatLongDate(patient.date).toLowerCase()}.`}
          </p>
        )}
      </div>

      <SuccesModal
        show={showVerificando}
        onClose={() => setShowVerificando(false)}
        none
        title='No disponible'
        text='Estamos trabajando en esta característica'
      />
    </div>
  );
};

export default PreviousConsultation;
