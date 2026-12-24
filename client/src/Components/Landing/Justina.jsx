import campaignHug from "../../Assets/Landing/campaign-hug.webp";
import family from "../../Assets/Landing/family.webp";
import justina from "../../Assets/Landing/justina.webp";
import newsCampaign from "../../Assets/Landing/news-campaign.webp";
import newsDonation from "../../Assets/Landing/news-donation.webp";
import newsInspiration from "../../Assets/Landing/news-inspiration.webp";
import ExternalLink from "./ExternalLink";
import { JUSTINA_STORY, LAW_TEXT } from "./links";

const NEWS = [
  {
    source: "Facebook, Multiplicate x7",
    title: "La campaña de Justina",
    text: "Lo que hace la campaña para que se hable de donación de órganos en todo el país.",
    href: "https://www.facebook.com/multiplicatex7/posts/pfbid014ZwDs82tZJsVn2rUkTBQqBHQ82xvFTMCH5YbKjgYYgUdWeaitHQ8NEKe9pB9uf7l",
    image: newsCampaign,
  },
  {
    source: "La Voz",
    title: "«En la vida real también podés hacer respawn»",
    text: "La campaña de Casa Justina por el Día de la Donación de Órganos.",
    href: "https://www.lavoz.com.ar/ciudadanos/en-la-vida-real-tambien-podes-hacer-respawn-la-campana-de-casa-justina-en-el-dia-de-donacion-de-organos/",
    image: newsDonation,
  },
  {
    source: "OSDE",
    title: "«Justina lidera desde la inspiración»",
    text: "Cómo empieza una campaña con un objetivo tan grande.",
    href: "https://www.osde.com.ar/salud-y-bienestar/justina-lidera-desde-la-inspiracion-12052.html",
    image: newsInspiration,
  },
];

const Justina = () => (
  <>
    <section id='justina' className='scroll-mt-16 bg-landing-peach'>
      <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[4fr_5fr] lg:gap-16'>
        <div>
          <h2 className='font-display text-3xl font-bold leading-tight text-landing-coral sm:text-4xl'>
            Quién era Justina
          </h2>
          <p className='mt-4 text-lg text-gray-700'>
            Justina Lo Cane tenía un año y medio cuando su familia supo que padecía una cardiopatía congénita. Con
            controles y medicación llevó una vida normal hasta los 12 años, cuando necesitó un trasplante de corazón.
          </p>
          <p className='mt-4 text-lg text-gray-700'>
            Murió en 2017, mientras lo esperaba. Su familia siguió con la campaña que ella había inspirado, y esta
            aplicación lleva su nombre en homenaje.
          </p>
          <ExternalLink href={JUSTINA_STORY} className='mt-4'>
            Leer su historia
          </ExternalLink>
        </div>
        <div className='grid grid-cols-3 gap-2 sm:gap-4'>
          {[
            { src: justina, alt: "Justina junto al dibujo de su corazón de colores" },
            { src: campaignHug, alt: "Un abrazo durante una marcha de la campaña" },
            { src: family, alt: "Una familia en un acto de la campaña" },
          ].map(({ src, alt }) => (
            <img
              key={src}
              src={src}
              alt={alt}
              loading='lazy'
              width='560'
              height='794'
              className='aspect-[5/7] h-auto w-full rounded-[10px] object-cover'
            />
          ))}
        </div>
      </div>
    </section>

    <section id='ley' className='scroll-mt-16 bg-white'>
      <div className='mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20'>
        <h2 className='font-display text-3xl font-bold leading-tight text-landing-teal sm:text-4xl'>Ley Justina</h2>
        <p className='mt-4 max-w-3xl text-lg text-gray-700'>
          El 4 de julio de 2018, la Cámara de Diputados aprobó por unanimidad la Ley 27.447. Desde entonces, en la
          Argentina toda persona mayor de 18 años es donante de órganos, salvo que haya dicho lo contrario.
        </p>
        <ExternalLink href={LAW_TEXT} className='mt-3'>
          Leer la ley
        </ExternalLink>
        <ul className='mt-8 grid gap-6 md:grid-cols-3'>
          {NEWS.map(({ source, title, text, href, image }) => (
            <li key={href}>
              <a
                href={href}
                target='_blank'
                rel='noopener noreferrer'
                className='group flex h-full flex-col overflow-hidden rounded-[10px] border border-gray-200 bg-white transition-shadow hover:shadow-lg'
              >
                <img
                  src={image}
                  alt=''
                  loading='lazy'
                  width='740'
                  height='454'
                  className='aspect-[16/9] h-auto w-full object-cover'
                />
                <span className='flex flex-1 flex-col p-5'>
                  <span className='text-sm text-gray-600'>{source}</span>
                  <span className='mt-1 text-lg font-semibold text-gray-800 group-hover:text-landing-violet group-hover:underline'>
                    {title}
                  </span>
                  <span className='mt-2 text-gray-700'>{text}</span>
                  <span className='sr-only'>(abre en otra pestaña)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </>
);

export default Justina;
