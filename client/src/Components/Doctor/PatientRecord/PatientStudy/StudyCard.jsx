import { useContext, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import { downloadPatientFile, removePatientFile } from "../../../../services/patientServices";
import { FILE_TYPES, saveFile } from "../../../../utils/files";
import { studyShape } from "../../../../utils/studies";
import RecordCard from "../RecordCard";
import StudyDetails from "./StudyDetails";
import { NOT_IN_RECORD } from "./StudyForm";

const linkStyle = "text-blueColor font-bold";

// `change` runs a change to the studies, and `isBusy` says that there is one in progress
const StudyCard = ({ patientId, study, change, isBusy, onEdit, onRemoved }) => {
  const { authData } = useContext(DoctorContext);
  const [working, setWorking] = useState(null);
  const [failure, setFailure] = useState(null);
  const { id, name, fileType } = study;

  // Returns whether it worked. After a removal the card is gone, so there is nothing else to update
  const run = async (action, task, message) => {
    setWorking(action);
    setFailure(null);
    try {
      await task();
      return true;
    } catch (error) {
      console.error(error);
      setFailure(error.status === 404 ? NOT_IN_RECORD : message);
      return false;
    } finally {
      setWorking(null);
    }
  };

  const handleDownload = () =>
    run(
      "download",
      async () =>
        saveFile(await downloadPatientFile(authData.token, patientId, id), `${name}.${FILE_TYPES[fileType].extension}`),
      "No pudimos descargar el estudio. Probá de nuevo en unos minutos."
    );

  const handleRemove = async () => {
    const removed = await run(
      "remove",
      () => change(() => removePatientFile(authData.token, patientId, id)),
      "No pudimos quitar el estudio. Probá de nuevo en unos minutos."
    );
    if (removed) onRemoved(study);
  };

  return (
    <RecordCard title={name}>
      <StudyDetails study={study} />
      <div className='flex flex-wrap gap-x-6 mt-2'>
        <button onClick={handleDownload} disabled={!!working} aria-label={`Descargar ${name}`} className={linkStyle}>
          {working === "download" ? "Descargando..." : "Descargar"}
        </button>
        <button onClick={onEdit} disabled={isBusy || !!working} aria-label={`Corregir ${name}`} className={linkStyle}>
          Corregir
        </button>
        <button onClick={handleRemove} disabled={isBusy || !!working} aria-label={`Quitar ${name}`} className={linkStyle}>
          {working === "remove" ? "Quitando..." : "Quitar"}
        </button>
      </div>
      {failure && <Alert type='error' message={failure} />}
    </RecordCard>
  );
};

StudyCard.propTypes = {
  patientId: PropTypes.number.isRequired,
  study: studyShape.isRequired,
  change: PropTypes.func.isRequired,
  isBusy: PropTypes.bool.isRequired,
  onEdit: PropTypes.func.isRequired,
  onRemoved: PropTypes.func.isRequired,
};

export default StudyCard;
