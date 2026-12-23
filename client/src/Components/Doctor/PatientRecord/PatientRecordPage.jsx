import { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Navigate, useLocation } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import Alert from "../../../helpers/atoms/Alert";
import Spinner from "../../../helpers/atoms/Spinner";
import DoctorHeader from "../DoctorHeader/DoctorHeader";

const PatientData = ({ patientId, load, onRetry, children }) => {
  const { authData } = useContext(DoctorContext);
  const [result, setResult] = useState({ status: "loading" });
  const token = authData?.token;

  useEffect(() => {
    if (!token) return;
    let ignore = false;
    const loadData = async () => {
      try {
        const data = await load(token, patientId);
        if (!ignore) setResult({ status: "ready", data });
      } catch (error) {
        console.error(error);
        if (!ignore) setResult({ status: "error" });
      }
    };
    loadData();
    return () => {
      ignore = true;
    };
  }, [load, token, patientId]);

  if (result.status === "loading") return <Spinner />;
  if (result.status === "error")
    return (
      <>
        <Alert type='error' message='No pudimos cargar los datos del paciente. Probá de nuevo en unos minutos.' />
        <button
          onClick={onRetry}
          className='w-full bg-blueColorClear font-semibold rounded-[10px] py-2 mt-5 text-white'
        >
          Reintentar
        </button>
      </>
    );
  return children(result.data, patientId);
};

PatientData.propTypes = {
  patientId: PropTypes.number.isRequired,
  load: PropTypes.func.isRequired,
  onRetry: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};

// What the pages of the record share: the chosen patient, and loading their data with `load(token, patientId)`.
// `load` must be the same function on every render. `children` receives what it returned and the id.
const PatientRecordPage = ({ title, load, children }) => {
  const { patient } = useLocation().state || {};
  const [attempt, setAttempt] = useState(0);

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/patientLists' replace />;

  return (
    <section>
      <DoctorHeader text={title} />
      <h2 className='font-bold mb-5'>{patient.name}</h2>
      {/* The key starts again from "loading": the data of one patient is never seen under the name of another */}
      <PatientData
        key={`${patient.id}-${attempt}`}
        patientId={patient.id}
        load={load}
        onRetry={() => setAttempt(attempt + 1)}
      >
        {children}
      </PatientData>
    </section>
  );
};

PatientRecordPage.propTypes = {
  title: PropTypes.string.isRequired,
  load: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};

export default PatientRecordPage;
