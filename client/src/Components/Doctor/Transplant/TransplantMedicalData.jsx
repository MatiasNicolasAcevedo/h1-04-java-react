import img from "../../../Assets/Imgs/userProfileIMG.png";
import RecordCard from "../../PatientRecord/RecordCard";
import PatientBanner from "../PatientBanner/PatientBanner";
import TransplantPage from "./TransplantPage";

const TransplantMedicalData = () => (
  <TransplantPage title='Ficha médica'>
    {(patient) => (
      <>
        <PatientBanner patient={{ name: patient.nombre, image: img }} detail={`${patient.edad} años`} />
        <RecordCard title='Datos'>
          <p>Fecha de nacimiento: {patient.fecha_nacimiento}</p>
          <p>Grupo sanguíneo: {patient.tipo_sangre}</p>
          <p>Órgano necesario: {patient.organo_necesario}</p>
        </RecordCard>
        <RecordCard title='Notas del médico'>
          <p>{patient.nota_medico}</p>
        </RecordCard>
      </>
    )}
  </TransplantPage>
);

export default TransplantMedicalData;
