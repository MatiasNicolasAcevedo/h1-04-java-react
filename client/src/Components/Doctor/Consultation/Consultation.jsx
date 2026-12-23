import { useContext, useState } from "react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import profileDoctor from "../../../Assets/Imgs/profileDoctor.png";
import SpeechRecognition from "./SpeechRecognition";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import SuccesModal from "../../Modals/SucessModal";
import Alert from "../../../helpers/atoms/Alert";
import Spinner from "../../../helpers/atoms/Spinner";
import { MAX_HISTORY_ENTRY } from "../../../services/patientServices";
import "./consultation.css";
import { translateAppointmentType } from "../../../utils/hourMapping";
import MainRecords from "../PatientRecords/MainRecords";

const Consultation = () => {
  const [showVerificando, setShowVerificando] = useState(false);
  const [error, setError] = useState(null);

  const location = useLocation();
  const { patient } = location.state || {}; // Access patient data from location state

  const navigate = useNavigate();
  const { setNotes, setConsultationPatient, recognizedText, savingNotes } = useContext(DoctorContext);

  const handleSubmitNotes = () => {
    // Checked here, where the notes can still be shortened
    if (recognizedText.trim().length > MAX_HISTORY_ENTRY) {
      setError(`Las notas no pueden superar los ${MAX_HISTORY_ENTRY} caracteres. Acortalas para continuar.`);
      return;
    }
    setNotes(recognizedText);
    setConsultationPatient(patient);
    navigate("/query-completion");
  };

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/doctorPatient' replace />;

  // Back here before the API answered: wait to know if the notes are still pending or already saved
  if (savingNotes) return <Spinner />;

  return (
    <div className='consultation flex flex-col justify-between'>
      <div>
        <DoctorHeader text={"Consulta"} />
        <div className='header'>
          <div>
            <img
              src={patient?.image || profileDoctor} // Usa la imagen pasada desde CardPatient
              alt={patient?.fullnamePatient || "Doctor"}
            />
          </div>
          <div className='detailsHeader'>
            <h2>{patient?.name || "Nombre del Paciente"}</h2>
            <p className='text-[#5A5555]'>
              {translateAppointmentType(patient?.description) ||
                "Descripción de la consulta"}
            </p>
          </div>
        </div>
        {/* <section className='containerTreatments m-0 p-0'>
        <button
          onClick={() => setShowVerificando(true)}
          className='treatmentsStylesDoctor bg-[#FF8A5B26] text-[#FF8A5B]'
        >
          <img className='text-red-600' src={consultation1} alt='Tratamiento' />
          <p>Tratamiento</p>
        </button>
        <button
          onClick={() => setShowVerificando(true)}
          className='treatmentsStylesDoctor bg-[#03A8AB26] text-[#03A8AB]'
        >
          <img src={consultation2} alt='Historia Clinica' />
          <p>Historia Clinica</p>
        </button>
        <button
          onClick={() => setShowVerificando(true)}
          className='treatmentsStylesDoctor bg-[#8163B026] text-[#8163B0]'
        >
          <img src={consultation3} alt='Estudios' />
          <p>Estudios</p>
        </button>
        <button
          onClick={() => setShowVerificando(true)}
          className='treatmentsStylesDoctor bg-[#EA526F26] text-[#EA526F]'
        >
          <img
            className='text-[#EA526F]'
            src={consultation4}
            alt='Medicación'
          />
          <p>Medicación</p>
        </button>
      </section> */}
        <MainRecords patient={patient} />
        {/* The key gives each consultation its own notes, even when jumping from one to another in the history */}
        <SpeechRecognition key={location.key} consultationKey={location.key} />
      </div>
      <div>
        {error && <Alert type='error' message={error} />}
        <button className='start-consultation' onClick={handleSubmitNotes}>
          Finalizar consulta
        </button>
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

export default Consultation;
