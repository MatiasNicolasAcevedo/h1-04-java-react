import { useContext, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import { isPrescriptionSaved, savePrescription } from "../../../services/prescriptionServices";
import Button from "../../../helpers/atoms/Button";
import Alert from "../../../helpers/atoms/Alert";
import SuccesModal from "../../Modals/SucessModal";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import checkImgSuccess from "../../../Assets/Imgs/checkImgSuccess.svg";
import justinaFirma from "../../../Assets/Imgs/justinaFirma.png";

export default function RecipeRegister() {
  const { state, key } = useLocation();
  const { authData } = useContext(DoctorContext);
  const [saveStatus, setSaveStatus] = useState("pending");
  const [alreadySaved] = useState(() => isPrescriptionSaved(key));
  const navigate = useNavigate();

  // Opened by its address, there is no prescription to sign
  if (!state?.prescription) return <Navigate to='/doctorPatient' replace />;

  // Back here, or reloaded, after saving it: it must not be signed again
  if (alreadySaved) return <Navigate to='/query-completion' replace />;

  const { patient, medicationName, prescription, treatment } = state;

  const handleSign = async () => {
    setSaveStatus("saving");
    try {
      await savePrescription(authData.token, key, { patientId: patient.id, treatment, prescription });
      setSaveStatus("saved");
    } catch (error) {
      console.error(error);
      setSaveStatus("error");
    }
  };

  const lines = [
    ["Paciente", patient.name],
    ["Medicamento", medicationName],
    ["Dosis", prescription.doseSize],
    ["Frecuencia", prescription.doseFrequency],
    ["Indicaciones", prescription.indications],
    [treatment.id ? "Tratamiento" : "Tratamiento nuevo", treatment.treatmentName],
  ];

  return (
    <section>
      <DoctorHeader text='Revisar la receta' />
      <div className='mb-5 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'>
        <dl>
          {lines.map(([label, value]) => (
            <div key={label} className='border-b border-gray-200 py-3 first:pt-0'>
              <dt className='text-sm text-gray-600'>{label}</dt>
              <dd className='break-words font-medium text-gray-800'>{value}</dd>
            </div>
          ))}
        </dl>
        <img src={justinaFirma} alt='' className='mt-4' />
      </div>
      {saveStatus === "error" && (
        <div className='mb-4'>
          <Alert type='error' message='No pudimos guardar la receta. Probá de nuevo en unos minutos.' />
        </div>
      )}
      <Button onClick={handleSign} disabled={saveStatus === "saving" || saveStatus === "saved"}>
        Firmar
      </Button>
      {/* Covers the page, so it cannot be left by accident in the middle of saving */}
      <SuccesModal
        show={saveStatus === "saving"}
        onClose={() => {}}
        busy
        title='Guardando la receta'
        text='Aguardá un momento.'
      />
      <SuccesModal
        show={saveStatus === "saved"}
        onClose={() => navigate("/query-completion", { replace: true })}
        check
        checkImg={checkImgSuccess}
        title='¡Receta guardada!'
        text={`${medicationName} para ${patient.name}`}
      />
    </section>
  );
}
