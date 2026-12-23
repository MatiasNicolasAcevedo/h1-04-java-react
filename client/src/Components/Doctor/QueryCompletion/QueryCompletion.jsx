import { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import profileDoctor from "../../../Assets/Imgs/profileDoctor.png";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import Alert from "../../../helpers/atoms/Alert";
import { attendAppointment } from "../../../services/appointmentService";
import { addMedicalHistory } from "../../../services/patientServices";
import SuccesModal from "../../Modals/SucessModal";
import agendarTurno from "../../../Assets/Imgs/agendarTurno.svg";
import agregarReceta from "../../../Assets/Imgs/agregarReceta.svg";
import { translateAppointmentType } from "../../../utils/hourMapping";
import "./queryCompletion.css";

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
    <div className=' query-completion flex flex-col justify-between h-full'>
      <div>
        <DoctorHeader text={"Recomendaciones y recetas"} />

        <section className='header'>
          <div>
            <img src={patient.image || profileDoctor} alt={patient.name} />
          </div>
          <div className='detailsHeader'>
            <h2>{patient.name}</h2>
            <p>{translateAppointmentType(patient.description)}</p>
          </div>
        </section>

        <section className='mt-10'>
          <p>Resumen de la consulta</p>
          <div className='queryNotes bg-white min-h-36'>
            <h2>Notas...</h2>
            <p>{savedNotes || notes || "No hay notas para guardar."}</p>
          </div>
        </section>
      </div>
      <div>
        <section className='footer-query-buttons'>
          <Link to='/doctorCalendar' className='B'>
            <img src={agendarTurno} alt='AgendarTurno' />
            Agendar turno
          </Link>
          <Link to='/doctorRecipe' className='A'>
            <img src={agregarReceta} alt='agregarReceta' />
            Agregar receta
          </Link>
        </section>

        {error && (
          <div className='mt-4'>
            <Alert type='error' message={error} />
          </div>
        )}
        <button
          className='start-consultation'
          onClick={handleFinish}
          disabled={savingNotes}
        >
          {savingNotes ? "Guardando..." : hasNotes ? "Guardar notas y terminar" : "Terminar"}
        </button>
      </div>
      <SuccesModal
        title={"Listo!"}
        text={"Las notas quedaron guardadas en la historia clínica."}
        show={showPopUp}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default QueryCompletion;
