import { Navigate, useLocation } from "react-router-dom";
import foldier from "../../../Assets/Imgs/foldier.svg";
import anotaciones from "../../../Assets/Imgs/anotaciones.svg";
import proximoTurno from "../../../Assets/Imgs/proximoTurno.svg";
import Tile from "../../../helpers/atoms/Tile";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";
import MainRecords from "./MainRecords";

const PatientRecords = () => {
  const { patient } = useLocation().state || {};

  // Opened by its address, there is no patient to show
  if (!patient) return <Navigate to='/patientLists' replace />;

  return (
    <section>
      <DoctorHeader text='Ficha del paciente' />
      <PatientBanner patient={patient} />
      <MainRecords patient={patient} />
      <div className='mt-4 grid grid-cols-2 gap-4'>
        <Tile image={foldier} label='Contacto' />
        <Tile image={anotaciones} label='Anotaciones' />
        <Tile image={foldier} label='Trasplante cruzado' />
        <Tile image={proximoTurno} label='Próximos turnos' />
      </div>
    </section>
  );
};

export default PatientRecords;
