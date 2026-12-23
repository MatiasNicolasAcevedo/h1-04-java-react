import { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import profileDoctor from "../../../Assets/Imgs/profileDoctor.png";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import Alert from "../../../helpers/atoms/Alert";
import { addMedicalHistory } from "../../../services/patientServices";
import SuccesModal from "../../Modals/SucessModal";
import agendarTurno from "../../../Assets/Imgs/agendarTurno.svg";
import agregarReceta from "../../../Assets/Imgs/agregarReceta.svg";
import { translateAppointmentType } from "../../../utils/hourMapping";
import "./queryCompletion.css";

const QueryCompletion = () => {
  const [showPopUp, setShowPopUp] = useState(false);
  const [savedNotes, setSavedNotes] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const { authData, notes, setNotes, setRecognizedText, consultationPatient: patient } = useContext(DoctorContext);

  const hasNotes = notes.trim() !== "";

  const handleFinish = async () => {
    if (!hasNotes) {
      navigate("/doctorPatient");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await addMedicalHistory(authData.token, patient.id, notes.trim());
      setSavedNotes(notes);
      // Coming back must not save them twice, nor touch the notes of another consultation
      const forgetSaved = (current) => (current === notes ? "" : current);
      setNotes(forgetSaved);
      setRecognizedText(forgetSaved);
      setShowPopUp(true);
    } catch (err) {
      console.error(err);
      setError("No pudimos guardar las notas. Probá de nuevo en unos minutos.");
    } finally {
      setIsSaving(false);
    }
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
            <p>{savedNotes || notes || "No escribiste notas en esta consulta."}</p>
          </div>
        </section>
      </div>
      <div>
        {/* Leaving in the middle of saving could end up saving the notes twice */}
        <section className={`footer-query-buttons ${isSaving ? "invisible" : ""}`}>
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
          disabled={isSaving}
        >
          {isSaving ? "Guardando..." : hasNotes ? "Guardar notas y terminar" : "Terminar"}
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
