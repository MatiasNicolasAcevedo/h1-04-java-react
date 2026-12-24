import { useState, useSyncExternalStore } from "react";
import { FaAndroid, FaApple } from "react-icons/fa";
import { FiDownload, FiMonitor } from "react-icons/fi";
import heart from "../../Assets/Landing/heart.webp";
import patientAppointments from "../../Assets/Landing/screens/patient-appointments.webp";
import { askToInstall, getInstallPrompt, subscribeToInstallPrompt } from "../../utils/installPrompt";
import { Phone } from "../Landing/DeviceFrame";
import FooterLanding from "../Landing/FooterLanding";
import PublicButton from "../Landing/PublicButton";
import SiteHeader from "../Landing/SiteHeader";

const DEVICES = [
  {
    name: "Android",
    icon: FaAndroid,
    tone: "bg-[#E3F7F7] text-landing-teal",
    steps: [
      "Abrí Justina.io en Chrome.",
      "Tocá el menú de los tres puntos.",
      "Elegí «Instalar aplicación» o «Agregar a la pantalla principal».",
    ],
  },
  {
    name: "iPhone y iPad",
    icon: FaApple,
    tone: "bg-[#FBDDE3] text-landing-coral",
    steps: ["Abrí Justina.io en Safari.", "Tocá el botón «Compartir».", "Elegí «Agregar a inicio» y confirmá."],
  },
  {
    name: "Computadora",
    icon: FiMonitor,
    tone: "bg-[#ECE5F6] text-landing-violet",
    steps: [
      "Abrí Justina.io en Chrome o Edge.",
      "Hacé clic en el ícono de instalar, a la derecha de la barra de direcciones.",
      "Confirmá con «Instalar».",
    ],
  },
];

const Download = () => {
  const canInstall = Boolean(useSyncExternalStore(subscribeToInstallPrompt, getInstallPrompt));
  const [isInstalled, setIsInstalled] = useState(false);

  const handleInstall = async () => setIsInstalled(await askToInstall());

  return (
    <div className='bg-white'>
      <SiteHeader />
      <main id='contenido'>
        <section className='overflow-hidden bg-landing-peach'>
          <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 md:grid-cols-[3fr_2fr] md:py-14'>
            <div>
              <h1 className='max-w-lg font-display text-[2.5rem] font-bold leading-none text-gray-800 sm:text-5xl'>
                Llevá Justina.io a todos tus dispositivos
              </h1>
              <p className='mt-5 max-w-lg text-lg text-gray-700'>
                Se instala desde el navegador, sin pasar por una tienda. Queda con su propio ícono y ocupa muy poco
                espacio. Para usarla necesitás conexión a internet.
              </p>
              <div className='mt-7 flex flex-col gap-3 sm:flex-row'>
                {canInstall && (
                  <PublicButton onClick={handleInstall}>
                    <FiDownload aria-hidden='true' />
                    Instalar en este dispositivo
                  </PublicButton>
                )}
                <PublicButton to='/login' variant={canInstall ? "outline" : "primary"}>
                  Usarla en el navegador
                </PublicButton>
              </div>
              <p role='status' className='mt-3 font-semibold text-landing-teal'>
                {isInstalled && "Listo: buscá el corazón de Justina.io entre tus aplicaciones."}
              </p>
            </div>
            <div className='relative mx-auto -mb-24 w-full max-w-xs md:-mb-40'>
              <img src={heart} alt='' width='800' height='610' className='h-auto w-full' />
              <Phone
                src={patientAppointments}
                alt='Turnos de un paciente en el celular'
                className='relative mx-auto -mt-[42%] w-[56%]'
              />
            </div>
          </div>
        </section>

        <section className='relative bg-white'>
          <div className='mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20'>
            <h2 className='font-display text-3xl font-bold leading-tight text-landing-violet sm:text-4xl'>
              Cómo instalarla
            </h2>
            <ul className='mt-8 grid gap-6 md:grid-cols-3'>
              {DEVICES.map(({ name, icon: Icon, tone, steps }) => (
                <li key={name} className='rounded-[10px] border border-gray-200 p-6'>
                  <span className={`flex h-12 w-12 items-center justify-center rounded-[10px] text-2xl ${tone}`}>
                    <Icon aria-hidden='true' />
                  </span>
                  <h3 className='mt-4 text-xl font-semibold text-gray-800'>{name}</h3>
                  <ol className='mt-3 list-decimal space-y-2 pl-5 text-gray-700'>
                    {steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
            <p className='mt-6 text-gray-700'>
              ¿Tu navegador no muestra la opción? Usala desde la web: es la misma aplicación.
            </p>
          </div>
        </section>
      </main>
      <FooterLanding />
    </div>
  );
};

export default Download;
