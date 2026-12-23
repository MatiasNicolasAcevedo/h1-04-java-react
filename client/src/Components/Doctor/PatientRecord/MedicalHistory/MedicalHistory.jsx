import { useContext, useEffect, useState } from "react";
import DoctorHeader from "../../DoctorHeader/DoctorHeader";
import CardMedicalHistory from "./CardMedicalHistory";
import DoctorContext from "../../../../context/DoctorContext";
import { Navigate, useLocation } from "react-router-dom";
import Spinner from "../../../../helpers/atoms/Spinner";

const MedicalHistory = () => {
  const [patientData, setPatientData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true); // Estado para manejar la carga de datos
  const { fetchPatientById } = useContext(DoctorContext);

  const location = useLocation();
  const { patient } = location.state || {};

  useEffect(() => {
    const loadPatientData = async () => {
      if (!patient) return;
      setLoading(true); // Establece el estado de carga en verdadero al comenzar

      try {
        const data = await fetchPatientById(patient.id);
        setPatientData(data.patient);
        setError(null);
      } catch (error) {
        setError("No pudimos cargar el historial médico. Probá de nuevo en unos minutos.");
        setPatientData([]);
        console.log(error);
      } finally {
        setLoading(false); // Establece el estado de carga en falso al finalizar
      }
    };

    loadPatientData();
  }, [patient, fetchPatientById]);

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/patientLists' replace />;

  return (
    <section className=''>
      <DoctorHeader text={"Historial Medico"} />

      {loading ? (
        <Spinner /> // Mensaje de carga mientras se obtienen los datos
      ) : error ? (
        <p>{error}</p> // Mensaje de error en caso de que ocurra un error
      ) : patientData.medicalHistory &&
        patientData.medicalHistory.length > 0 ? (
        patientData.medicalHistory.map((history, index) => (
          <CardMedicalHistory
            key={index}
            history={history}
            patient={patientData}
          />
        ))
      ) : (
        <p>No hay historial médico disponible.</p> // Mensaje cuando no hay historial médico
      )}
    </section>
  );
};

export default MedicalHistory;
