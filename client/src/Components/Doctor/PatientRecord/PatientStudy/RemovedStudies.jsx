import { useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../../context/DoctorContext";
import Button from "../../../../helpers/atoms/Button";
import Alert from "../../../../helpers/atoms/Alert";
import { getRemovedPatientFiles, restorePatientFile } from "../../../../services/patientServices";
import { formatDate, localDay } from "../../../../utils/dates";
import RecordCard from "../../../PatientRecord/RecordCard";
import StudyDetails from "../../../PatientRecord/StudyDetails";

// Loaded only when the doctor opens it: almost nobody needs it.
// `change` runs a change to the studies, and `isBusy` says that there is one in progress
const RemovedStudies = ({ patientId, change, isBusy, onRestored }) => {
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
      const restored = await change(() => restorePatientFile(token, patientId, id));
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
      {!studies && (failure ? <Button variant='link' onClick={load}>Reintentar</Button> : <p>Cargando...</p>)}
      {studies?.length === 0 && <p>No hay estudios quitados.</p>}
      {studies?.map((study) => (
        <RecordCard key={study.id} title={study.name}>
          <StudyDetails study={study} />
          <p className='text-sm'>
            Quitado el {formatDate(localDay(study.removedAt))} por {study.removedBy}
          </p>
          <Button
            variant='link'
            onClick={() => handleRestore(study.id)}
            disabled={isBusy}
            aria-label={`Restaurar ${study.name}`}
            className='mt-1'
          >
            {restoring === study.id ? "Restaurando..." : "Restaurar"}
          </Button>
        </RecordCard>
      ))}
    </section>
  );
};

RemovedStudies.propTypes = {
  patientId: PropTypes.number.isRequired,
  change: PropTypes.func.isRequired,
  isBusy: PropTypes.bool.isRequired,
  onRestored: PropTypes.func.isRequired,
};

export default RemovedStudies;
