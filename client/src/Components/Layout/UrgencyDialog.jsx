import { useEffect } from "react";
import PropTypes from "prop-types";
import { FiPhoneCall } from "react-icons/fi";

// The app cannot call anyone by itself: it says so and gives the number of the medical emergencies of Argentina
const UrgencyDialog = ({ onClose }) => {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='urgency-title'
        className='w-full max-w-sm rounded-[10px] bg-white p-6 text-center shadow-lg'
      >
        <h2 id='urgency-title' className='text-xl font-semibold'>
          ¿Tenés una urgencia?
        </h2>
        <p className='mt-2 text-gray-600'>
          Llamá al 107, el número de emergencias médicas. Justina no hace la llamada ni avisa a tu médico.
        </p>
        <a
          href='tel:107'
          autoFocus
          className='mt-6 flex items-center justify-center gap-2 rounded-[10px] bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-800'
        >
          <FiPhoneCall aria-hidden='true' />
          Llamar al 107
        </a>
        <button
          type='button'
          onClick={onClose}
          className='mt-3 w-full rounded-[10px] px-4 py-3 font-semibold text-gray-700 hover:bg-gray-100'
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};

UrgencyDialog.propTypes = {
  onClose: PropTypes.func.isRequired,
};

export default UrgencyDialog;
