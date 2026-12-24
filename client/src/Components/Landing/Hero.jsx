import heart from "../../Assets/Landing/heart.webp";
import doctorAgenda from "../../Assets/Landing/screens/doctor-agenda.webp";
import patientAppointments from "../../Assets/Landing/screens/patient-appointments.webp";
import { Laptop, Phone } from "./DeviceFrame";
import PublicButton from "./PublicButton";

const Hero = () => (
  <section className='overflow-hidden bg-landing-peach'>
    <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 md:pb-20 md:pt-14 lg:grid-cols-[5fr_6fr] lg:gap-8'>
      <div>
        <h1 className='max-w-lg font-display text-[2.5rem] font-bold leading-none tracking-tight text-gray-800 sm:text-[3.5rem]'>
          Justina.io, <span className='block'>pensada para vos</span>
        </h1>
        <p className='mt-5 max-w-lg text-lg text-gray-700'>
          Los turnos, los tratamientos y los estudios de cada paciente trasplantado, en un solo lugar para quien se
          cuida y para quien lo atiende.
        </p>
        <div className='mt-7 flex flex-col gap-3 sm:flex-row'>
          <PublicButton to='/login'>Iniciar sesión</PublicButton>
          <PublicButton to='/#demostracion' variant='outline'>
            Ver la demostración
          </PublicButton>
        </div>
      </div>
      <div className='relative mx-auto w-full max-w-xl pt-[14%]'>
        <img
          src={heart}
          alt=''
          width='800'
          height='610'
          className='absolute left-1/2 top-0 h-auto w-[74%] -translate-x-1/2'
        />
        <Laptop
          src={doctorAgenda}
          alt='Agenda de un doctor en la computadora, con los turnos del día'
          className='relative mr-[8%] mt-[18%]'
        />
        <Phone
          src={patientAppointments}
          alt='Turnos de un paciente en el celular'
          className='absolute -bottom-[7%] right-0 w-[27%]'
        />
      </div>
    </div>
  </section>
);

export default Hero;
