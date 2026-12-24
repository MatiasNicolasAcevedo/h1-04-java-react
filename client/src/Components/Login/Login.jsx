import { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as loginService } from "../../services/authService";
import Alert from "../../helpers/atoms/Alert";
import InputComponent from "../../helpers/atoms/InputComponent";
import Button from "../../helpers/atoms/Button";
import logo from "../../Assets/Imgs/logo.png";
import AuthContext from "../../context/DoctorContext";
import SuccesModal from "../../Components/Modals/SucessModal";

// Only set where the example data is public (client/.env.example)
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD;

const DEMO_USERS = [
  ["Paciente", "maria@patient.com"],
  ["Doctor", "doctor1@doctor.com"],
  ["Admin", "admin1@admin.com"],
];

const WRONG_CREDENTIALS = "El email o la contraseña no son correctos.";
const LOGIN_FAILED = "No pudimos iniciar tu sesión. Probá de nuevo en unos minutos.";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isRecovering, setIsRecovering] = useState(false);

  const navigate = useNavigate();
  const { login, authData, sessionExpired } = useContext(AuthContext);

  useEffect(() => {
    if (authData) {
      switch (authData.role) {
        case "DOCTOR":
          navigate("/doctorPatient", { replace: true });
          break;
        case "PATIENT":
          navigate("/patient", { replace: true });
          break;
        case "ADMIN":
          navigate("/admin", { replace: true });
          break;
        default:
          navigate("/", { replace: true });
          break;
      }
    }
  }, [authData, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await loginService(email, password);
      login(data.data);
    } catch (error) {
      // 400: the API rejects the format (for example, a short password) before checking it
      const isWrongCredentials = error.status === 400 || error.status === 401;
      setErrorMessage(isWrongCredentials ? WRONG_CREDENTIALS : LOGIN_FAILED);
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
  };

  return (
    <main className='mx-auto flex w-full max-w-md flex-col items-center px-4 py-8'>
      <Link to='/'>
        <img className='h-auto w-52 md:w-60' src={logo} width='500' height='361' alt='Justina.io, ir a la página principal' />
      </Link>

      <form
        className='mt-8 flex w-full flex-col gap-4 rounded-[10px] border border-gray-200 bg-white p-6 shadow-sm'
        onSubmit={handleSubmit}
      >
        <h1 className='text-xl font-semibold text-gray-800'>Iniciar sesión</h1>
        <InputComponent
          name='email'
          label='Email'
          type='email'
          disabled={isLoading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <InputComponent
          name='password'
          label='Contraseña'
          type='password'
          disabled={isLoading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {errorMessage && <Alert type='error' message={errorMessage} />}
        {sessionExpired && !errorMessage && (
          <Alert type='info' message='Tu sesión venció. Volvé a iniciar sesión.' />
        )}
        <Button type='submit' disabled={isLoading}>
          {isLoading ? "Ingresando..." : "Continuar"}
        </Button>
        <Button variant='link' className='self-center' onClick={() => setIsRecovering(true)} disabled={isLoading}>
          Olvidé mi contraseña
        </Button>
      </form>
      <Button variant='link' to='/manual' className='mt-4'>
        ¿Cómo se usa? Leé el manual
      </Button>

      {DEMO_PASSWORD && (
        <section aria-labelledby='demo' className='mt-6 w-full text-center'>
          <h2 id='demo' className='mb-3 text-sm text-gray-600'>
            Para probar la app, completá con un usuario de ejemplo:
          </h2>
          <div className='flex gap-3'>
            {DEMO_USERS.map(([role, demoEmail]) => (
              <Button key={role} variant='secondary' onClick={() => fillDemo(demoEmail)} disabled={isLoading}>
                {role}
              </Button>
            ))}
          </div>
        </section>
      )}

      <SuccesModal
        title='Recuperar la contraseña'
        text='Todavía no se puede hacer desde la app. Pedile una contraseña nueva a quien administra Justina en tu institución.'
        show={isRecovering}
        onClose={() => setIsRecovering(false)}
      />
    </main>
  );
};

export default Login;
