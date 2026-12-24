import { useState } from "react";
import { FiPlay } from "react-icons/fi";
import poster from "../../Assets/Landing/screens/doctor-agenda.webp";

const VIDEO = "https://www.youtube-nocookie.com/embed/RtNjyRXNGm8?autoplay=1&rel=0";

// The player of YouTube weighs more than the page, so it loads only when someone wants to see the video
const Demo = () => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section id='demostracion' className='scroll-mt-16 bg-[#3D2C5C]'>
      <div className='mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 md:py-20'>
        <h2 className='font-display text-3xl font-bold leading-tight text-white sm:text-4xl'>Mirala en acción</h2>
        <p className='mx-auto mt-3 max-w-xl text-lg text-[#E9E1F5]'>
          La demostración que presentó el equipo en la hackatón. Desde entonces, la aplicación sumó funciones y un
          diseño nuevo.
        </p>
        <div className='relative mt-8 aspect-video overflow-hidden rounded-[10px] bg-black shadow-xl'>
          {isPlaying ? (
            <iframe
              src={VIDEO}
              title='Demostración de Justina.io'
              allow='autoplay; encrypted-media; picture-in-picture; web-share'
              referrerPolicy='strict-origin-when-cross-origin'
              allowFullScreen
              className='h-full w-full'
            />
          ) : (
            <button
              type='button'
              onClick={() => setIsPlaying(true)}
              className='group h-full w-full focus-visible:outline-offset-[-6px]'
            >
              <img
                src={poster}
                alt=''
                loading='lazy'
                width='2240'
                height='1400'
                className='h-full w-full object-cover object-top opacity-25'
              />
              <span className='absolute inset-0 flex flex-col items-center justify-center gap-3 text-lg font-semibold text-white'>
                <span className='flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl text-landing-coral shadow-xl transition-transform group-hover:scale-105'>
                  <FiPlay aria-hidden='true' className='ml-1 fill-current' />
                </span>
                Reproducir el video
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Demo;
