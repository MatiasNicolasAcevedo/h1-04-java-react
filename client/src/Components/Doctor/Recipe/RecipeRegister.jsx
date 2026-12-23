import { useContext, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import { isPrescriptionSaved, savePrescription } from "../../../services/prescriptionServices";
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

  return (
    <div className='flex flex-col justify-between h-full'>
      <div>
        <DoctorHeader text={"Receta medica"} />
        <div className='bg-white rounded-[10px] shadow-xl p-5 mb-5'>
          <h2 className='font-bold'>{patient.name}</h2>
          <p className='mt-4'>Medicamento:</p>
          <p>{medicationName}</p>
          <p className='mt-4'>Dosis:</p>
          <p>{prescription.doseSize}</p>
          <p className='mt-4'>Frecuencia de administración:</p>
          <p>{prescription.doseFrequency}</p>
          <p className='mt-4'>Indicaciones:</p>
          <p>{prescription.indications}</p>
          <p className='mt-4'>{treatment.id ? "Tratamiento:" : "Tratamiento nuevo:"}</p>
          <p>{treatment.treatmentName}</p>

          <p className='text-[#6E30A1] font-semibold  text-sm italic mt-4'>
            Gestiona tus recetas médicas <br /> con facilidad y seguridad.
          </p>

          <img src={justinaFirma} alt='' />
        </div>
      </div>
      <div>
        {saveStatus === "error" && (
          <div className='mb-4'>
            <Alert type='error' message='No pudimos guardar la receta. Probá de nuevo en unos minutos.' />
          </div>
        )}
        <button
          onClick={handleSign}
          disabled={saveStatus === "saving" || saveStatus === "saved"}
          className='w-full bg-blueColorClear font-semibold rounded-[10px] py-2 text-center text-white'
        >
          Firmar
        </button>
      </div>
      {/* Covers the page, so it cannot be left by accident in the middle of saving */}
      <SuccesModal
        show={saveStatus === "saving"}
        onClose={() => {}}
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
    </div>
  );
}
