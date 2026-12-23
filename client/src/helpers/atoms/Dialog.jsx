import { useEffect, useId, useRef } from "react";
import PropTypes from "prop-types";

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

// A message over the page. The keyboard stays inside until it closes, and then returns to where it was
const Dialog = ({ title, text, onClose, children }) => {
  const box = useRef(null);
  const close = useRef(onClose);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement;
    const focusable = () => [...box.current.querySelectorAll(FOCUSABLE)];
    (focusable()[0] ?? box.current).focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") close.current();
      if (event.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0] ?? box.current;
      const last = elements[elements.length - 1] ?? box.current;
      const outside = !elements.includes(document.activeElement);
      if (outside || document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previous?.focus?.();
    };
  }, []);

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={box}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        aria-describedby={text ? textId : undefined}
        tabIndex={-1}
        className='flex w-full max-w-sm max-h-full flex-col overflow-y-auto rounded-[10px] bg-white p-6 text-center shadow-lg'
      >
        <h2 id={titleId} className='text-xl font-semibold text-gray-800'>
          {title}
        </h2>
        {text && (
          <p id={textId} className='mt-2 text-gray-600'>
            {text}
          </p>
        )}
        {children}
      </div>
    </div>
  );
};

Dialog.propTypes = {
  title: PropTypes.string.isRequired,
  text: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export default Dialog;
