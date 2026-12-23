import { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../context/DoctorContext";
import Alert from "../../helpers/atoms/Alert";
import Button from "../../helpers/atoms/Button";
import Spinner from "../../helpers/atoms/Spinner";

const Loader = ({ patientId, load, errorMessage, onRetry, children }) => {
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
        <Alert type='error' message={errorMessage} />
        <Button onClick={onRetry} className='mt-5'>
          Reintentar
        </Button>
      </>
    );
  return children(result.data, patientId);
};

Loader.propTypes = {
  patientId: PropTypes.number.isRequired,
  load: PropTypes.func.isRequired,
  errorMessage: PropTypes.string.isRequired,
  onRetry: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};

// Loads something of a patient with `load(token, patientId)`, which must be the same function on every render.
// `children` receives what it returned and the id
const PatientData = ({ patientId, ...props }) => {
  const [attempt, setAttempt] = useState(0);
  // The key starts again from "loading": the data of one patient is never seen under the name of another
  return (
    <Loader key={`${patientId}-${attempt}`} patientId={patientId} onRetry={() => setAttempt(attempt + 1)} {...props} />
  );
};

PatientData.propTypes = {
  patientId: PropTypes.number.isRequired,
  load: PropTypes.func.isRequired,
  errorMessage: PropTypes.string.isRequired,
  children: PropTypes.func.isRequired,
};

export default PatientData;
