import { Suspense, useContext, useEffect } from "react";
import PropTypes from "prop-types";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { FiHelpCircle, FiLogOut } from "react-icons/fi";
import logo from "../../Assets/Imgs/logo.png";
import miniLogo from "../../Assets/Imgs/miniLogo.png";
import DoctorContext from "../../context/DoctorContext";
import Spinner from "../../helpers/atoms/Spinner";
import { helpFor } from "../Manual/content";

const isCurrent = ({ to, paths = [] }, pathname) =>
  [to, ...paths].some((path) => path === pathname || pathname.startsWith(`${path}/`));

// Sections go to a route (`to`) or open something over the page (`onClick`)
const SectionLink = ({ section, active, className, children }) =>
  section.to ? (
    <Link to={section.to} aria-current={active ? "page" : undefined} className={className}>
      {children}
    </Link>
  ) : (
    <button type='button' onClick={section.onClick} aria-current={active ? "page" : undefined} className={className}>
      {children}
    </button>
  );

const sectionShape = PropTypes.shape({
  label: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  to: PropTypes.string,
  paths: PropTypes.arrayOf(PropTypes.string),
  onClick: PropTypes.func,
});

SectionLink.propTypes = {
  section: sectionShape.isRequired,
  active: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
};

// The frame of every private page: side menu from 768 px, and top and bottom bars on phones.
// `sections` are the main sections of the role, the same in both menus.
const AppLayout = ({ sections, children }) => {
  const { authData, logout } = useContext(DoctorContext);
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();

  // A new page starts at the top; going back keeps the place
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // In another tab: the notes of a consultation or a form with something written are not lost
  const help = {
    href: helpFor(authData?.role, pathname),
    target: "_blank",
    rel: "noopener",
    "aria-label": "Ayuda (se abre en otra pestaña)",
  };

  const isActive = (section) => Boolean(section.to) && isCurrent(section, pathname);

  return (
    <div className='min-h-screen md:pl-60'>
      <aside className='hidden md:flex flex-col fixed inset-y-0 left-0 w-60 overflow-y-auto bg-white border-r border-gray-200 p-4 z-40'>
        <img src={logo} alt='Justina.io' className='w-36 mx-auto mt-2 mb-6' />
        <nav aria-label='Menú principal' className='flex flex-col gap-1'>
          {sections.map((section) => (
            <SectionLink
              key={section.label}
              section={section}
              active={isActive(section)}
              className={`flex items-center gap-3 rounded-[10px] px-4 py-3 text-left font-medium transition-colors ${
                isActive(section) ? "bg-brand-soft text-brand-dark" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <section.icon className='w-5 h-5 shrink-0' aria-hidden='true' />
              {section.label}
            </SectionLink>
          ))}
        </nav>
        <a
          {...help}
          className='mt-auto flex items-center gap-3 rounded-[10px] px-4 py-3 font-medium text-gray-700 hover:bg-gray-100 transition-colors'
        >
          <FiHelpCircle className='w-5 h-5' aria-hidden='true' />
          Ayuda
        </a>
        <button
          type='button'
          onClick={handleLogout}
          className='flex items-center gap-3 rounded-[10px] px-4 py-3 font-medium text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors'
        >
          <FiLogOut className='w-5 h-5' aria-hidden='true' />
          Cerrar sesión
        </button>
      </aside>

      <header className='md:hidden sticky top-0 z-40 flex items-center justify-between bg-white border-b border-gray-200 pl-4 pr-2 h-14'>
        <img src={miniLogo} alt='Justina.io' className='h-7' />
        <div className='flex'>
          <a {...help} className='flex items-center justify-center w-11 h-11 rounded-full text-gray-600 hover:bg-gray-100'>
            <FiHelpCircle className='w-5 h-5' aria-hidden='true' />
          </a>
          <button
            type='button'
            onClick={handleLogout}
            aria-label='Cerrar sesión'
            className='flex items-center justify-center w-11 h-11 rounded-full text-gray-600 hover:bg-gray-100'
          >
            <FiLogOut className='w-5 h-5' aria-hidden='true' />
          </button>
        </div>
      </header>

      <main className='mx-auto w-full max-w-2xl px-4 pt-5 pb-24 md:px-8 md:py-8'>
        {/* The menu stays in place while the page downloads */}
        <Suspense fallback={<Spinner />}>{children}</Suspense>
      </main>

      <nav
        aria-label='Menú principal'
        className='md:hidden fixed inset-x-0 bottom-0 z-40 flex bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]'
      >
        {sections.map((section) => (
          <SectionLink
            key={section.label}
            section={section}
            active={isActive(section)}
            className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-1 h-16 text-xs font-medium ${
              isActive(section) ? "text-brand-dark" : "text-gray-600"
            }`}
          >
            <span className={`flex items-center justify-center w-12 h-7 rounded-full ${isActive(section) ? "bg-brand-soft" : ""}`}>
              <section.icon className='w-5 h-5' aria-hidden='true' />
            </span>
            {section.label}
          </SectionLink>
        ))}
      </nav>
    </div>
  );
};

AppLayout.propTypes = {
  sections: PropTypes.arrayOf(sectionShape).isRequired,
  children: PropTypes.node,
};

export default AppLayout;
