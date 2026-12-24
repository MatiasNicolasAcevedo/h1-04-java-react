import { useContext, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import { attendAppointment } from "../../../services/appointmentService";
import { addMedicalHistory } from "../../../services/patientServices";
import SuccesModal from "../../Modals/SucessModal";
import agendarTurno from "../../../Assets/Imgs/agendarTurno.svg";
import agregarReceta from "../../../Assets/Imgs/agregarReceta.svg";
import { translateAppointmentType } from "../../../utils/hourMapping";

const QueryCompletion = () => {
  const [showPopUp, setShowPopUp] = useState(false);
  const [savedNotes, setSavedNotes] = useState(null);
  const [error, setError] = useState(null);
  const [cannotAttend, setCannotAttend] = useState(false);
  const navigate = useNavigate();

  const { authData, notes, setNotes, setRecognizedText, savingNotes, setSavingNotes, consultationPatient: patient } =
    useContext(DoctorContext);

  const hasNotes = notes.trim() !== "";

  const saveNotes = async () => {
    try {
      await addMedicalHistory(authData.token, patient.id, notes.trim());
      setSavedNotes(notes);
      // Coming back must not save them twice. Nothing else can be written while saving: Consultation waits
      setNotes("");
      setRecognizedText("");
      return true;
    } catch (err) {
      console.error(err);
      setError("No pudimos guardar las notas. Probá de nuevo en unos minutos.");
      return false;
    }
  };

  const markAsAttended = async () => {
    if (!patient.appointmentId || cannotAttend) return true;
    try {
      await attendAppointment(authData.token, patient.appointmentId);
      return true;
    } catch (err) {
      console.error(err);
      if (err.status === 409) {
        // It was cancelled or moved meanwhile: the doctor can still finish
        setCannotAttend(true);
        setError("El turno no quedó como atendido: puede que lo hayan cancelado o cambiado de fecha. Tocá «Terminar» para salir.");
      } else {
        setError("No pudimos marcar el turno como atendido. Probá de nuevo en unos minutos.");
      }
      return false;
    }
  };

  const handleFinish = async () => {
    setError(null);
    setSavingNotes(true);
    const finished = (!hasNotes || (await saveNotes())) && (await markAsAttended());
    setSavingNotes(false);
    if (!finished) return;
    if (hasNotes) setShowPopUp(true);
    else navigate("/doctorPatient");
  };

  const handleCloseModal = () => {
    setShowPopUp(false);
    navigate("/doctorPatient");
  };

  // Opened by its address or after a reload, there is no consultation to show
  if (!patient) return <Navigate to='/doctorPatient' replace />;

  return (
    <section>
      <DoctorHeader text='Cierre de la consulta' />
      <PatientBanner patient={patient} detail={translateAppointmentType(patient.description)} />

      <div className='mb-5 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'>
        <h3 className='font-semibold text-gray-800'>Resumen de la consulta</h3>
        <p className='mt-2 whitespace-pre-line break-words text-gray-700'>{savedNotes || notes || "No hay notas para guardar."}</p>
        {hasNotes && (
          <p className='mt-3 text-sm text-gray-600'>Al guardarlas, el paciente las puede leer en su historia clínica.</p>
        )}
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2'>
        <Button variant='secondary' to='/doctorCalendar'>
          <img src={agendarTurno} alt='' />
          Agendar turno
        </Button>
        <Button variant='secondary' to='/doctorRecipe'>
          <img src={agregarReceta} alt='' />
          Agregar receta
        </Button>
      </div>

      {error && (
        <div className='mb-4'>
          <Alert type='error' message={error} />
        </div>
      )}
      <Button onClick={handleFinish} disabled={savingNotes}>
        {savingNotes ? "Guardando..." : hasNotes ? "Guardar notas y terminar" : "Terminar"}
      </Button>
      <SuccesModal
        title='¡Listo!'
        text='Las notas quedaron guardadas en la historia clínica.'
        show={showPopUp}
        onClose={handleCloseModal}
      />
    </section>
  );
};

export default QueryCompletion;
