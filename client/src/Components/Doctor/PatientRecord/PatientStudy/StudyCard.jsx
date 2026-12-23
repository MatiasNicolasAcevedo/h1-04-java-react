import { useContext, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import { downloadPatientFile } from "../../../../services/patientServices";
import { formatDate } from "../../../../utils/dates";
import { FILE_TYPES, saveFile } from "../../../../utils/files";
import { studyTypes } from "../../../../utils/studies";
import RecordCard from "../RecordCard";

const StudyCard = ({ patientId, study: { id, name, date, type, fileType } }) => {
  const { authData } = useContext(DoctorContext);
  const [status, setStatus] = useState("idle");
  const { label, extension } = FILE_TYPES[fileType];

  const handleDownload = async () => {
    setStatus("downloading");
    try {
      saveFile(await downloadPatientFile(authData.token, patientId, id), `${name}.${extension}`);
      setStatus("idle");
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  return (
    <RecordCard title={name}>
      <p>{studyTypes[type]}</p>
      <p>
        {formatDate(date)} · {label}
      </p>
      <button
        onClick={handleDownload}
        disabled={status === "downloading"}
        aria-label={`Descargar ${name}`}
        className='text-blueColor font-bold mt-2'
      >
        {status === "downloading" ? "Descargando..." : "Descargar"}
      </button>
      {status === "error" && <Alert type='error' message='No pudimos descargar el estudio. Probá de nuevo en unos minutos.' />}
    </RecordCard>
  );
};

StudyCard.propTypes = {
  patientId: PropTypes.number.isRequired,
  study: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    fileType: PropTypes.string.isRequired,
  }).isRequired,
};

export default StudyCard;
