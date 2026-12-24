import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import "@fontsource-variable/josefin-sans";
import heart from "../../Assets/Landing/heart.webp";
import miniLogo from "../../Assets/Imgs/miniLogo.png";
import PublicButton from "./PublicButton";

const LINKS = [
  { to: "/#funciones", label: "Funciones" },
  { to: "/manual", label: "Cómo se usa" },
  { to: "/#justina", label: "Quién era Justina" },
  { to: "/#ley", label: "Ley Justina" },
  { to: "/#preguntas", label: "Preguntas" },
  { to: "/download", label: "Instalar" },
];

const MENU_ID = "site-menu";

// The header of the public pages: the landing, /download and /manual. Below 1024 px, the links go in a menu that opens with a button
const SiteHeader = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef(null);
  const { pathname, hash, key } = useLocation();

  // The router changes the address but does not move the page
  useEffect(() => {
    setIsOpen(false);
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView?.();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeWithEscape = (event) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      menuButton.current.focus(); // The link that had the focus is hidden now
    };
    document.addEventListener("keydown", closeWithEscape);
    return () => document.removeEventListener("keydown", closeWithEscape);
  }, [isOpen]);

  return (
    <header className='sticky top-0 z-40 border-b border-[#F0D3C0] bg-landing-peach'>
      <a
        href='#contenido'
        className='sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-[10px] focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-landing-violet'
      >
        Ir al contenido
      </a>
      <div className='mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6'>
        <Link to='/' className='flex min-h-11 shrink-0 items-center gap-2' aria-label='Justina.io, inicio'>
          <img src={heart} alt='' width='800' height='610' className='h-8 w-auto' />
          <img src={miniLogo} alt='' width='235' height='56' className='h-5 w-auto sm:h-6' />
        </Link>
        <nav aria-label='Principal' className='hidden lg:block'>
          <ul className='flex items-center gap-1'>
            {LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  className='flex min-h-11 items-center whitespace-nowrap rounded-[10px] px-2 text-sm font-semibold text-gray-800 hover:bg-white/70 hover:text-landing-violet xl:px-3 xl:text-base'
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className='flex items-center gap-1'>
          <PublicButton to='/login' className='!px-4 sm:whitespace-nowrap text-sm sm:text-base'>
            Iniciar sesión
          </PublicButton>
          <button
            ref={menuButton}
            type='button'
            aria-expanded={isOpen}
            aria-controls={MENU_ID}
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setIsOpen(!isOpen)}
            className='flex h-11 w-11 items-center justify-center rounded-[10px] text-2xl text-gray-800 hover:bg-white/70 lg:hidden'
          >
            {isOpen ? <FiX aria-hidden='true' /> : <FiMenu aria-hidden='true' />}
          </button>
        </div>
      </div>
      <nav
        id={MENU_ID}
        aria-label='Menú'
        hidden={!isOpen}
        className='absolute inset-x-0 top-full border-b border-[#F0D3C0] bg-white shadow-lg lg:hidden'
      >
        <ul className='mx-auto max-w-6xl px-2 py-2 sm:px-4'>
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <Link
                to={to}
                onClick={() => setIsOpen(false)}
                className='flex min-h-12 items-center rounded-[10px] px-3 text-lg font-semibold text-gray-800 hover:bg-landing-peach'
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default SiteHeader;
