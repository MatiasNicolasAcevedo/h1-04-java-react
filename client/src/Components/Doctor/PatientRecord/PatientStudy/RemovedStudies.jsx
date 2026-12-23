import { useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import { getRemovedPatientFiles, restorePatientFile } from "../../../../services/patientServices";
import { formatDate, localDay } from "../../../../utils/dates";
import RecordCard from "../RecordCard";
import StudyDetails from "./StudyDetails";

// Loaded only when the doctor opens it: almost nobody needs it
const RemovedStudies = ({ patientId, onRestored }) => {
  const { authData } = useContext(DoctorContext);
  const [studies, setStudies] = useState(null);
  const [failure, setFailure] = useState(null);
  const [restoring, setRestoring] = useState(null);
  const token = authData?.token;

  const load = useCallback(async () => {
    setFailure(null);
    try {
      setStudies(await getRemovedPatientFiles(token, patientId));
    } catch (error) {
      console.error(error);
      setFailure("No pudimos cargar los estudios quitados. Probá de nuevo en unos minutos.");
    }
  }, [token, patientId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRestore = async (id) => {
    setRestoring(id);
    setFailure(null);
    try {
      const restored = await restorePatientFile(token, patientId, id);
      setStudies((current) => current.filter((study) => study.id !== id));
      onRestored(restored);
    } catch (error) {
      console.error(error);
      setFailure(
        error.status === 404
          ? "Este estudio ya no está entre los quitados: puede que alguien lo haya restaurado."
          : "No pudimos restaurar el estudio. Probá de nuevo en unos minutos."
      );
    } finally {
      setRestoring(null);
    }
  };

  return (
    <section aria-label='Estudios quitados' className='mt-5'>
      {failure && (
        <div className='mb-5'>
          <Alert type='error' message={failure} />
        </div>
      )}
      {!studies && (failure ? <button onClick={load} className='text-blueColor font-bold'>Reintentar</button> : <p>Cargando...</p>)}
      {studies?.length === 0 && <p>No hay estudios quitados.</p>}
      {studies?.map((study) => (
        <RecordCard key={study.id} title={study.name}>
          <StudyDetails study={study} />
          <p className='text-sm'>
            Quitado el {formatDate(localDay(study.removedAt))} por {study.removedBy}
          </p>
          <button
            onClick={() => handleRestore(study.id)}
            disabled={restoring !== null}
            aria-label={`Restaurar ${study.name}`}
            className='text-blueColor font-bold mt-2'
          >
            {restoring === study.id ? "Restaurando..." : "Restaurar"}
          </button>
        </RecordCard>
      ))}
    </section>
  );
};

RemovedStudies.propTypes = {
  patientId: PropTypes.number.isRequired,
  onRestored: PropTypes.func.isRequired,
};

export default RemovedStudies;
