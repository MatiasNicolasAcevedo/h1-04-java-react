import { useState } from "react";
import PropTypes from "prop-types";
import Alert from "../../../../helpers/atoms/Alert";
import { getPatientFiles } from "../../../../services/patientServices";
import PatientRecordPage from "../PatientRecordPage";
import StudyCard from "./StudyCard";
import StudyForm from "./StudyForm";

// The same order as the API
const newestFirst = (a, b) => b.date.localeCompare(a.date) || b.id - a.id;

const Studies = ({ patientId, saved }) => {
  const [studies, setStudies] = useState(saved);
  const [isAdding, setIsAdding] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const handleSaved = (study) => {
    setStudies([...studies, study].sort(newestFirst));
    setLastSaved(study.name);
    setIsAdding(false);
  };

  return (
    <>
      {isAdding ? (
        <StudyForm patientId={patientId} onSaved={handleSaved} onCancel={() => setIsAdding(false)} />
      ) : (
        <button
          onClick={() => {
            setLastSaved(null);
            setIsAdding(true);
          }}
          className='w-full bg-blueColorClear font-semibold rounded-[10px] py-2 mb-5 text-white'
        >
          Cargar estudio
        </button>
      )}
      {lastSaved && (
        <div className='mb-5'>
          <Alert type='success' message={`«${lastSaved}» quedó guardado en la ficha del paciente.`} />
        </div>
      )}
      {studies.map((study) => (
        <StudyCard key={study.id} patientId={patientId} study={study} />
      ))}
      {studies.length === 0 && <p>La ficha de este paciente no tiene estudios cargados.</p>}
    </>
  );
};

Studies.propTypes = {
  patientId: PropTypes.number.isRequired,
  saved: PropTypes.array.isRequired,
};

const PatientStudy = () => (
  <PatientRecordPage title='Estudios' load={getPatientFiles}>
    {(files, patientId) => <Studies patientId={patientId} saved={files} />}
  </PatientRecordPage>
);

export default PatientStudy;
