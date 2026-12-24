import { useContext, useEffect } from "react";
import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { FiPrinter } from "react-icons/fi";
import logo from "../../Assets/Imgs/logo.png";
import miniLogo from "../../Assets/Imgs/miniLogo.png";
import DoctorContext from "../../context/DoctorContext";
import { guides } from "./content";

const HOMES = { PATIENT: "/patient", DOCTOR: "/doctorPatient", ADMIN: "/admin" };

// The images load when they are about to be seen, and the paper needs all of them
const print = async () => {
  const images = [...document.querySelectorAll("main img")];
  images.forEach((image) => {
    image.loading = "eager";
  });
  await Promise.allSettled(images.map((image) => image.decode()));
  window.print();
};

const TABS = [{ to: "/manual", name: "Inicio" }, ...guides.map(({ slug, name }) => ({ to: `/manual/${slug}`, name }))];

// The frame of the manual, which anyone can read without an account
const ManualFrame = ({ title, children }) => {
  const { authData } = useContext(DoctorContext);
  const { pathname, hash } = useLocation();
  const home = HOMES[authData?.role];

  useEffect(() => {
    const chapter = hash && document.getElementById(hash.slice(1));
    if (chapter) chapter.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · Justina.io`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className='min-h-screen'>
      <header className='sticky top-0 z-40 border-b border-gray-200 bg-white print:hidden'>
        <div className='mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4'>
          <Link to='/' aria-label='Justina.io, ir a la página principal'>
            <img src={miniLogo} alt='' className='h-7' />
          </Link>
          <div className='flex items-center gap-1'>
            <button
              type='button'
              onClick={print}
              aria-label='Imprimir o guardar en PDF'
              className='flex h-11 items-center gap-2 rounded-[10px] px-3 font-semibold text-gray-700 hover:bg-gray-100'
            >
              <FiPrinter className='h-5 w-5' aria-hidden='true' />
              <span className='hidden sm:inline'>Imprimir o guardar en PDF</span>
            </button>
            <Link
              to={home || "/login"}
              className='flex h-10 items-center rounded-[10px] bg-brand px-4 font-semibold text-white hover:bg-brand-dark'
            >
              {home ? "Ir a la app" : "Iniciar sesión"}
            </Link>
          </div>
        </div>
      </header>
      <main className='mx-auto max-w-6xl px-4 pb-16 pt-6 md:pt-10 print:p-0'>
        <img src={logo} alt='Justina.io' className='mx-auto mb-6 hidden w-40 print:block' />
        <nav aria-label='Partes del manual' className='mb-8 grid grid-cols-2 gap-2 sm:flex print:hidden'>
          {TABS.map(({ to, name }) => (
            <Link
              key={to}
              to={to}
              aria-current={pathname === to ? "page" : undefined}
              className={`flex min-h-10 items-center justify-center rounded-full border px-5 font-semibold ${
                pathname === to ? "border-brand bg-brand text-white" : "border-gray-300 bg-white text-gray-700 hover:border-brand"
              }`}
            >
              {name}
            </Link>
          ))}
        </nav>
        {children}
      </main>
    </div>
  );
};

ManualFrame.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default ManualFrame;
