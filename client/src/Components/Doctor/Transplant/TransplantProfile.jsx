import img from "../../../Assets/Imgs/userProfileIMG.png";
import imgPatient from "../../../Assets/Imgs/doctorFooter3.png";
import imgSearch from "../../../Assets/Imgs/searchPatient.png";
import Tile from "../../../helpers/atoms/Tile";
import PatientBanner from "../PatientBanner/PatientBanner";
import TransplantPage from "./TransplantPage";

const TransplantProfile = () => (
  <TransplantPage title='Ficha de trasplante'>
    {(patient, id) => (
      <>
        <PatientBanner
          patient={{ name: patient.nombre, image: img }}
          detail={`Órgano necesario: ${patient.organo_necesario}`}
        />
        <div className='grid grid-cols-2 gap-4'>
          <Tile to={`/transplantMedicalData/${id}`} image={imgPatient} label='Ficha médica' />
          <Tile to={`/transplantSearch/${id}`} image={imgSearch} label='Búsqueda de compatibilidad' />
        </div>
      </>
    )}
  </TransplantPage>
);

export default TransplantProfile;
