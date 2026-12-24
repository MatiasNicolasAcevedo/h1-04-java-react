import { FaFacebookF, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import miniLogo from "../../Assets/Imgs/miniLogo.png";
import camilo from "../../Assets/Landing/team/camilo.webp";
import cyn from "../../Assets/Landing/team/cyn.webp";
import diego from "../../Assets/Landing/team/diego.webp";
import facu from "../../Assets/Landing/team/facu.webp";
import lisandro from "../../Assets/Landing/team/lisandro.webp";
import marli from "../../Assets/Landing/team/marli.webp";
import matias from "../../Assets/Landing/team/matias.webp";
import valerie from "../../Assets/Landing/team/valerie.webp";
import ExternalLink from "./ExternalLink";
import { REPOSITORY } from "./links";

const TEAM = [
  { name: "Diego Gonzalez", role: "Team Leader", linkedin: "https://www.linkedin.com/in/diego-gonzalez-7937aa16/", avatar: diego },
  { name: "Yosmarli Parica", role: "QA Tester", linkedin: "https://www.linkedin.com/in/yosmarli-parica-1156461a2/", avatar: marli },
  { name: "Cynthia Olocco", role: "Diseño UX/UI", linkedin: "https://www.linkedin.com/in/cynthia-olocco-141081295/", avatar: cyn },
  { name: "Lisandro Argüello", role: "Diseño UX/UI", linkedin: "https://www.linkedin.com/in/lisandroarguello/", avatar: lisandro },
  { name: "Facundo Bacigalupo", role: "Frontend", linkedin: "https://www.linkedin.com/in/facundomarcobacigalupo/", avatar: facu },
  { name: "Camilo Martinez", role: "Frontend", linkedin: "https://www.linkedin.com/in/camilomartinez01/", avatar: camilo },
  { name: "Valerie Ramos", role: "Backend", linkedin: "https://www.linkedin.com/in/valeriedramosg/", avatar: valerie },
  { name: "Matias Acevedo", role: "Backend", linkedin: "https://www.linkedin.com/in/matias-nicolas-acevedo/", avatar: matias },
];

const CAMPAIGN = [
  { name: "Facebook", href: "https://www.facebook.com/multiplicatex7/", icon: FaFacebookF },
  { name: "Instagram", href: "https://www.instagram.com/MultiplicateX7/", icon: FaInstagram },
  { name: "X", href: "https://x.com/zeke_lo_cane", icon: FaXTwitter },
  { name: "YouTube", href: "https://www.youtube.com/@multiplicatex7lacampanadej631", icon: FaYoutube },
];

const FooterLanding = () => (
  <footer className='bg-landing-peach'>
    <div className='mx-auto max-w-6xl px-4 py-12 sm:px-6'>
      <h2 className='font-display text-2xl font-bold text-gray-800'>El equipo</h2>
      <ul className='mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        {TEAM.map(({ name, role, linkedin, avatar }) => (
          <li key={name}>
            <a
              href={linkedin}
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center gap-3 rounded-[10px] bg-white p-3 hover:bg-[#F1ECF8]'
            >
              <img src={avatar} alt='' loading='lazy' width='128' height='128' className='h-12 w-12 rounded-full' />
              <span className='min-w-0 flex-1'>
                <span className='block font-semibold leading-tight text-gray-800'>{name}</span>
                <span className='text-sm text-gray-600'>{role}</span>
              </span>
              <FaLinkedin aria-hidden='true' className='shrink-0 text-xl text-landing-violet' />
              <span className='sr-only'>LinkedIn (abre en otra pestaña)</span>
            </a>
          </li>
        ))}
      </ul>

      <div className='mt-10 grid gap-8 border-t border-[#E8BFA8] pt-8 md:grid-cols-2'>
        <div>
          <img src={miniLogo} alt='Justina.io' width='235' height='56' className='h-7 w-auto' />
          <p className='mt-3 max-w-md text-gray-700'>
            Hecha en 2024 por el equipo h1-04-java-react en la hackatón de No Country. No es un sitio oficial de la
            campaña de Justina.
          </p>
          <ExternalLink href={REPOSITORY} className='mt-1'>
            Código en GitHub
          </ExternalLink>
        </div>
        <div className='md:justify-self-end'>
          <h2 className='font-semibold text-gray-800'>Seguí la campaña de Justina</h2>
          <ul className='mt-3 flex gap-3'>
            {CAMPAIGN.map(({ name, href, icon: Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={`La campaña en ${name} (abre en otra pestaña)`}
                  className='flex h-11 w-11 items-center justify-center rounded-full bg-landing-teal text-lg text-white hover:bg-[#084A4C]'
                >
                  <Icon aria-hidden='true' />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </footer>
);

export default FooterLanding;
