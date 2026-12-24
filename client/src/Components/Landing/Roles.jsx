import PropTypes from "prop-types";
import { FiActivity, FiCalendar, FiClipboard, FiFileText, FiFilter, FiFolder, FiUserPlus } from "react-icons/fi";
import doctors from "../../Assets/Landing/doctors.webp";
import patient from "../../Assets/Landing/patient.webp";
import adminAgenda from "../../Assets/Landing/screens/admin-agenda.webp";
import doctorConsultation from "../../Assets/Landing/screens/doctor-consultation.webp";
import patientMedication from "../../Assets/Landing/screens/patient-medication.webp";
import { Laptop, Phone } from "./DeviceFrame";

// A photo with a screen of the app in front of its left side, away from the faces
const PhotoWithPhone = ({ photo, screen, alt, backdrop }) => (
  <div className='relative mx-auto w-full max-w-md py-8 pl-[24%]'>
    <div className={`absolute inset-y-0 right-0 w-[70%] rounded-[10px] ${backdrop}`} />
    <img
      src={photo}
      alt=''
      loading='lazy'
      width='676'
      height='676'
      className='relative aspect-square w-full -translate-x-4 rounded-[10px] object-cover'
    />
    <Phone
      src={screen}
      alt={alt}
      loading='lazy'
      className='absolute bottom-0 left-0 w-[42%]'
    />
  </div>
);

PhotoWithPhone.propTypes = {
  photo: PropTypes.string.isRequired,
  screen: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  backdrop: PropTypes.string.isRequired,
};

const ROLES = [
  {
    title: "Para pacientes",
    text: "Te acompaña antes, durante y después del trasplante, con tu información siempre a mano.",
    background: "bg-white",
    tone: "text-landing-coral",
    icon: "bg-[#FBDDE3] text-landing-coral",
    features: [
      { icon: FiCalendar, title: "Turnos", text: "Pedí un turno en el día y la hora que te queden bien, y cancelalo si no podés ir." },
      { icon: FiActivity, title: "Medicación", text: "Consultá qué te recetaron, en qué dosis y cada cuánto tomarlo." },
      { icon: FiFileText, title: "Historia clínica y estudios", text: "Leé tu historia y los resultados que cargó tu equipo médico." },
    ],
    picture: (
      <PhotoWithPhone
        photo={patient}
        screen={patientMedication}
        alt='Medicación de un paciente en el celular'
        backdrop='bg-[#FBDDE3]'
      />
    ),
  },
  {
    title: "Para profesionales de la salud",
    text: "La agenda, la ficha del paciente y la consulta en el mismo lugar, en la computadora o en el celular.",
    background: "bg-[#E3F7F7]",
    tone: "text-landing-teal",
    icon: "bg-white text-landing-teal",
    features: [
      { icon: FiCalendar, title: "Agenda semanal", text: "Mirá tus turnos día por día y reagendalos cuando haga falta." },
      { icon: FiFolder, title: "Ficha del paciente", text: "Revisá su historia clínica, sus tratamientos y sus estudios antes de atenderlo." },
      { icon: FiClipboard, title: "Consulta", text: "Tomá notas, recetá, cargá estudios y dejá agendado el próximo turno." },
    ],
    picture: (
      <PhotoWithPhone
        photo={doctors}
        screen={doctorConsultation}
        alt='Consulta de un doctor en el celular'
        backdrop='bg-[#A9E6E6]'
      />
    ),
  },
  {
    title: "Para la administración",
    text: "Una vista de toda la institución para organizar el día sin planillas aparte.",
    background: "bg-white",
    tone: "text-landing-violet",
    icon: "bg-[#ECE5F6] text-landing-violet",
    features: [
      { icon: FiFilter, title: "Todos los turnos", text: "Seguí la agenda de cada médico o la de todos juntos." },
      { icon: FiUserPlus, title: "Altas", text: "Sumá pacientes y profesionales con sus datos completos." },
    ],
    picture: (
      <Laptop src={adminAgenda} alt='Agenda de todos los médicos en la computadora' loading='lazy' className='w-full' />
    ),
  },
];

const Roles = () => (
  <div id='funciones' className='scroll-mt-16'>
    {ROLES.map(({ title, text, background, tone, icon, features, picture }, index) => (
      <section key={title} className={background}>
        <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20 lg:gap-16'>
          <div className={index % 2 ? "" : "md:order-last"}>
            <h2 className={`font-display text-3xl font-bold leading-tight sm:text-4xl ${tone}`}>{title}</h2>
            <p className='mt-3 text-lg text-gray-700'>{text}</p>
            <ul className='mt-8 space-y-6'>
              {features.map(({ icon: Icon, title: name, text: detail }) => (
                <li key={name} className='flex gap-4'>
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] text-2xl ${icon}`}>
                    <Icon aria-hidden='true' />
                  </span>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>{name}</h3>
                    <p className='text-gray-700'>{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {picture}
        </div>
      </section>
    ))}
  </div>
);

export default Roles;
