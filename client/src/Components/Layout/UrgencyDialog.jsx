import PropTypes from "prop-types";
import { FiPhoneCall } from "react-icons/fi";
import Dialog from "../../helpers/atoms/Dialog";

// The app cannot call anyone by itself: it says so and gives the number of the medical emergencies of Argentina
const UrgencyDialog = ({ onClose }) => (
  <Dialog title='¿Tenés una urgencia?' onClose={onClose}>
    <p className='mt-2 text-gray-600'>
      Llamá al 107, el número de emergencias médicas. Justina no hace la llamada ni avisa a tu médico.
    </p>
    <a
      href='tel:107'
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
  </Dialog>
);

UrgencyDialog.propTypes = {
  onClose: PropTypes.func.isRequired,
};

export default UrgencyDialog;
