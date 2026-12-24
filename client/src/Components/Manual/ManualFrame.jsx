import { useEffect } from "react";
import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { FiPrinter } from "react-icons/fi";
import logo from "../../Assets/Imgs/logo.png";
import SiteHeader from "../Landing/SiteHeader";
import { guides } from "./content";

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
  const { pathname } = useLocation();

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · Justina.io`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className='min-h-screen'>
      <div className='contents print:hidden'>
        <SiteHeader />
      </div>
      <main id='contenido' className='mx-auto max-w-6xl px-4 pb-16 pt-6 md:pt-10 print:p-0'>
        <img src={logo} alt='Justina.io' className='mx-auto mb-6 hidden w-40 print:block' />
        <nav aria-label='Partes del manual' className='mb-8 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap print:hidden'>
          {TABS.map(({ to, name }) => (
            <Link
              key={to}
              to={to}
              aria-current={pathname === to ? "page" : undefined}
              className={`flex min-h-10 items-center justify-center rounded-full border px-5 font-semibold ${
                pathname === to ? "border-landing-violet bg-landing-violet text-white" : "border-gray-300 bg-white text-gray-700 hover:border-landing-violet"
              }`}
            >
              {name}
            </Link>
          ))}
          <button
            type='button'
            onClick={print}
            className='col-span-2 flex min-h-10 items-center justify-center gap-2 rounded-full px-4 font-semibold text-landing-violet hover:bg-white sm:ml-auto'
          >
            <FiPrinter className='h-5 w-5' aria-hidden='true' />
            Imprimir o guardar en PDF
          </button>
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
