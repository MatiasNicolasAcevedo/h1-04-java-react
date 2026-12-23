import { useContext, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import { getPatientFiles, updatePatientFile, uploadPatientFile } from "../../../../services/patientServices";
import PatientRecordPage from "../PatientRecordPage";
import RemovedStudies from "./RemovedStudies";
import StudyCard from "./StudyCard";
import StudyForm from "./StudyForm";

// The same order as the API
const newestFirst = (a, b) => b.date.localeCompare(a.date) || b.id - a.id;

const NEW = "new";

const Studies = ({ patientId, saved }) => {
  const { authData } = useContext(DoctorContext);
  const [studies, setStudies] = useState(saved);
  // Only one form at a time: NEW, or the id of the study being corrected
  const [openForm, setOpenForm] = useState(null);
  const [notice, setNotice] = useState(null);
  const [showsRemoved, setShowsRemoved] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // One change at a time: opening or closing something else would hide the result of the one in progress
  const change = async (task) => {
    setIsBusy(true);
    try {
      return await task();
    } finally {
      setIsBusy(false);
    }
  };

  const open = (form) => {
    setNotice(null);
    setOpenForm(form);
  };
  // For a study that was added, corrected or restored
  const put = (study, message) => {
    setStudies((current) => [...current.filter(({ id }) => id !== study.id), study].sort(newestFirst));
    setNotice(message);
  };

  const handleRemoved = ({ id, name }) => {
    setStudies((current) => current.filter((study) => study.id !== id));
    setNotice(`«${name}» ya no está en la ficha. Podés restaurarlo desde «Ver estudios quitados».`);
    // Opened again, it loads the new list
    setShowsRemoved(false);
  };

  return (
    <>
      {openForm === NEW ? (
        <StudyForm
          save={(study) => change(() => uploadPatientFile(authData.token, patientId, study))}
          isBusy={isBusy}
          onSaved={(study) => {
            put(study, `«${study.name}» quedó guardado en la ficha del paciente.`);
            setOpenForm(null);
          }}
          onCancel={() => setOpenForm(null)}
        />
      ) : (
        <button
          onClick={() => open(NEW)}
          disabled={isBusy}
          className='w-full bg-blueColorClear font-semibold rounded-[10px] py-2 mb-5 text-white'
        >
          Cargar estudio
        </button>
      )}
      {notice && (
        <div className='mb-5'>
          <Alert type='success' message={notice} />
        </div>
      )}
      {studies.map((study) =>
        openForm === study.id ? (
          <StudyForm
            key={study.id}
            study={study}
            save={(details) => change(() => updatePatientFile(authData.token, patientId, study.id, details))}
            isBusy={isBusy}
            onSaved={(corrected) => {
              put(corrected, `Los datos de «${corrected.name}» quedaron corregidos.`);
              setOpenForm(null);
            }}
            onCancel={() => setOpenForm(null)}
          />
        ) : (
          <StudyCard
            key={study.id}
            patientId={patientId}
            study={study}
            change={change}
            isBusy={isBusy}
            onEdit={() => open(study.id)}
            onRemoved={handleRemoved}
          />
        )
      )}
      {studies.length === 0 && <p>La ficha de este paciente no tiene estudios cargados.</p>}
      <button
        onClick={() => setShowsRemoved(!showsRemoved)}
        disabled={isBusy}
        aria-expanded={showsRemoved}
        className='text-blueColor font-bold mt-5'
      >
        {showsRemoved ? "Ocultar estudios quitados" : "Ver estudios quitados"}
      </button>
      {showsRemoved && (
        <RemovedStudies
          patientId={patientId}
          change={change}
          isBusy={isBusy}
          onRestored={(study) => put(study, `«${study.name}» volvió a la ficha del paciente.`)}
        />
      )}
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
