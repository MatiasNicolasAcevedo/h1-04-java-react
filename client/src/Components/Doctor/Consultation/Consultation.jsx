import { useCallback, useContext, useState } from "react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import SpeechRecognition from "./SpeechRecognition";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import Spinner from "../../../helpers/atoms/Spinner";
import { MAX_HISTORY_ENTRY } from "../../../services/patientServices";
import { translateAppointmentType } from "../../../utils/hourMapping";
import MainRecords from "../PatientRecords/MainRecords";

const Consultation = () => {
  const [error, setError] = useState(null);
  const [dictating, setDictating] = useState(false);

  const location = useLocation();
  const { patient } = location.state || {}; // Access patient data from location state

  const navigate = useNavigate();
  const { setNotes, setConsultationPatient, recognizedText, savingNotes } = useContext(DoctorContext);

  const handleDictatingChange = useCallback((isDictating) => {
    setDictating(isDictating);
    setError(null);
  }, []);

  const handleSubmitNotes = () => {
    if (dictating) {
      setError("Todavía hay un dictado en curso. Esperá a que aparezca el texto en las notas, así no se pierde.");
      return;
    }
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
    <section>
      <DoctorHeader text='Consulta' />
      <PatientBanner patient={patient} detail={translateAppointmentType(patient.description)} />
      <MainRecords patient={patient} />
      <p className='-mb-2 mt-5 text-sm text-gray-600'>El paciente puede leer estas notas en su historia clínica.</p>
      {/* The key gives each consultation its own notes, even when jumping from one to another in the history */}
      <SpeechRecognition
        key={location.key}
        consultationKey={location.key}
        onDictatingChange={handleDictatingChange}
      />
      {error && (
        <div className='mb-4'>
          <Alert type='error' message={error} />
        </div>
      )}
      <Button onClick={handleSubmitNotes}>Finalizar consulta</Button>
    </section>
  );
};

export default Consultation;
