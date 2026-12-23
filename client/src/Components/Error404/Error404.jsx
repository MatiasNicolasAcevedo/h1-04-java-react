import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../Assets/Imgs/logo.png";
import DoctorContext from "../../context/DoctorContext";
import Button from "../../helpers/atoms/Button";

const HOMES = { PATIENT: "/patient", DOCTOR: "/doctorPatient", ADMIN: "/admin" };

const Error404 = () => {
  const { authData } = useContext(DoctorContext);
  const navigate = useNavigate();
  const home = HOMES[authData?.role];

  return (
    <main className='mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-4 py-8 text-center'>
      <img src={logo} alt='Justina.io' className='h-auto w-44' />
      <h1 className='mt-8 text-2xl font-semibold text-gray-800'>No encontramos esta página</h1>
      <p className='mb-8 mt-2 text-gray-600'>Puede que la dirección esté mal escrita o que la página ya no exista.</p>
      <div className='flex w-full flex-col gap-3'>
        <Button to={home || "/"}>{home ? "Ir a mi inicio" : "Ir a la página principal"}</Button>
        <Button variant='secondary' onClick={() => navigate(-1)}>
          Volver atrás
        </Button>
      </div>
    </main>
  );
};

export default Error404;
