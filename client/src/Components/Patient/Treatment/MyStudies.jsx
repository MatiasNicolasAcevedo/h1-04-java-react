import { useContext, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../context/DoctorContext";
import Alert from "../../../helpers/atoms/Alert";
import Button from "../../../helpers/atoms/Button";
import { downloadPatientFile, getPatientFiles } from "../../../services/patientServices";
import { FILE_TYPES, saveFile } from "../../../utils/files";
import { studyShape } from "../../../utils/studies";
import RecordCard from "../../PatientRecord/RecordCard";
import StudyDetails from "../../PatientRecord/StudyDetails";
import MyRecordPage from "./MyRecordPage";

const Study = ({ study, patientId }) => {
  const { authData } = useContext(DoctorContext);
  const [isDownloading, setIsDownloading] = useState(false);
  const [failed, setFailed] = useState(false);
  const { id, name, fileType } = study;

  const handleDownload = async () => {
    setIsDownloading(true);
    setFailed(false);
    try {
      saveFile(await downloadPatientFile(authData.token, patientId, id), `${name}.${FILE_TYPES[fileType].extension}`);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <RecordCard title={name}>
      <StudyDetails study={study} />
      <Button variant='link' onClick={handleDownload} disabled={isDownloading} aria-label={`Descargar ${name}`} className='mt-2'>
        {isDownloading ? "Descargando..." : "Descargar"}
      </Button>
      {failed && <Alert type='error' message='No pudimos descargar el estudio. Probá de nuevo en unos minutos.' />}
    </RecordCard>
  );
};

Study.propTypes = {
  study: studyShape.isRequired,
  patientId: PropTypes.number.isRequired,
};

const MyStudies = () => (
  <MyRecordPage title='Estudios' load={getPatientFiles}>
    {(studies, patientId) =>
      studies.length > 0 ? (
        studies.map((study) => <Study key={study.id} study={study} patientId={patientId} />)
      ) : (
        <p>Todavía no tenés estudios: aparecen acá cuando tu médico los carga.</p>
      )
    }
  </MyRecordPage>
);

export default MyStudies;
