import { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import profileDoctor from "../../../Assets/Imgs/profileDoctor.png";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import SuccesModal from "../../Modals/SucessModal";
import agendarTurno from "../../../Assets/Imgs/agendarTurno.svg";
import agregarReceta from "../../../Assets/Imgs/agregarReceta.svg";
import { translateAppointmentType } from "../../../utils/hourMapping";
import "./queryCompletion.css";

const QueryCompletion = () => {
  const [showPopUp, setShowPopUp] = useState(false);
  const navigate = useNavigate();

  const { notes, consultationPatient: patient } = useContext(DoctorContext);

  const handlePopUp = () => {
    setShowPopUp(true);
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
            <p>{notes}</p>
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

        {/* 
      <section className='writeTextQuery'>
        <p>Indicaciones</p>
        <textarea
          name='text'
          id='text'
          className={isFocused ? "focused" : ""}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        ></textarea>
      </section> */}
        <button className='start-consultation' onClick={handlePopUp}>
          Enviar
        </button>
      </div>
      <SuccesModal
        title={"Listo!"}
        text={"Se agendo la proxima cita y se envio la receta exitosamente"}
        show={showPopUp}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default QueryCompletion;
