import PropTypes from "prop-types";
import Button from "../../helpers/atoms/Button";
import Dialog from "../../helpers/atoms/Dialog";

// A message over the page. With `viewButtons` it asks to confirm; with `busy` it only waits, and cannot be closed
const SuccesModal = ({ checkImg, show, onClose, title, text, check, viewButtons = false, confirm, busy = false }) => {
  if (!show) return null;

  return (
    <Dialog title={title} onClose={busy ? () => {} : onClose}>
      {check && checkImg && (
        <div className='order-first mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand p-3'>
          <img src={checkImg} alt='' className='h-full w-full object-contain' />
        </div>
      )}
      <p className='mt-2 text-gray-600'>{text}</p>
      {!busy && (
        <div className='mt-6 flex gap-3'>
          <Button variant={viewButtons ? "secondary" : "primary"} onClick={onClose}>
            {viewButtons ? "Cancelar" : "Aceptar"}
          </Button>
          {viewButtons && <Button onClick={confirm}>Confirmar</Button>}
        </div>
      )}
    </Dialog>
  );
};

SuccesModal.propTypes = {
  checkImg: PropTypes.string,
  show: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  check: PropTypes.bool,
  viewButtons: PropTypes.bool,
  confirm: PropTypes.func,
  busy: PropTypes.bool,
};

export default SuccesModal;
