import { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { FiBell, FiLock, FiLogOut } from "react-icons/fi";
import DoctorContext from "../../context/DoctorContext";
import Alert from "../../helpers/atoms/Alert";
import Button from "../../helpers/atoms/Button";
import PageHeader from "../../helpers/atoms/PageHeader";
import Spinner from "../../helpers/atoms/Spinner";

const join = (...parts) => parts.filter(Boolean).join(" ");

const personalData = ({ email, phone, document, address }) => [
  ["Documento", document?.documentNumber],
  ["Correo electrónico", email],
  ["Teléfono", phone],
  ["Domicilio", join(address?.street, address?.number, address?.district)],
  ["Ciudad", join(address?.city, address?.province)],
];

const COMING_SOON = [
  { label: "Notificaciones", icon: FiBell },
  { label: "Seguridad y privacidad", icon: FiLock },
];

const CARD = "mb-5 rounded-[10px] border border-gray-200 bg-white px-5 shadow-sm";

// The account of the person who is using the app. `load(id)` returns their user, and must be the same on every render
const AccountSettings = ({ load, image }) => {
  const { authData, logout } = useContext(DoctorContext);
  const [result, setResult] = useState({ status: "loading" });
  const navigate = useNavigate();
  const id = authData?.id;

  useEffect(() => {
    if (!id) return;
    let ignore = false;
    const loadUser = async () => {
      try {
        const user = await load(id);
        if (!ignore) setResult({ status: "ready", user });
      } catch (error) {
        console.error(error);
        if (!ignore) setResult({ status: "error" });
      }
    };
    loadUser();
    return () => {
      ignore = true;
    };
  }, [load, id]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const { status, user } = result;

  return (
    <section>
      <PageHeader text='Ajustes' />
      {status === "loading" && <Spinner />}
      {status === "error" && (
        <div className='mb-5'>
          <Alert type='error' message='No pudimos cargar tus datos. Probá de nuevo en unos minutos.' />
        </div>
      )}
      {status === "ready" && (
        <>
          <div className='mb-6 flex flex-col items-center text-center'>
            <img src={image} alt='' className='h-28 w-28 rounded-full object-cover' />
            <h2 className='mt-3 text-xl font-semibold text-gray-800'>{join(user.firstName, user.lastName)}</h2>
          </div>
          <h3 className='mb-2 font-semibold text-gray-800'>Datos personales</h3>
          <dl className={`${CARD} divide-y divide-gray-200`}>
            {personalData(user).map(([label, value]) => (
              <div key={label} className='py-3'>
                <dt className='text-sm text-gray-600'>{label}</dt>
                <dd className='break-words font-medium text-gray-800'>{value || "Sin cargar"}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <ul className={`${CARD} divide-y divide-gray-200`}>
        {COMING_SOON.map(({ label, icon: Icon }) => (
          <li key={label} className='flex items-center gap-3 py-4 text-gray-600'>
            <Icon className='h-5 w-5 shrink-0' aria-hidden='true' />
            <span className='flex-1'>{label}</span>
            <span className='text-sm'>Próximamente</span>
          </li>
        ))}
      </ul>
      <Button variant='secondary' onClick={handleLogout}>
        <FiLogOut aria-hidden='true' />
        Cerrar sesión
      </Button>
    </section>
  );
};

AccountSettings.propTypes = {
  load: PropTypes.func.isRequired,
  image: PropTypes.string.isRequired,
};

export default AccountSettings;
