import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const BLOCK = "flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-3 text-center font-semibold transition-colors";

const VARIANTS = {
  // The main action of the page: one per page
  primary: `${BLOCK} bg-brand text-white hover:bg-brand-dark`,
  secondary: `${BLOCK} bg-brand-soft text-brand-dark hover:bg-[#BEE6FA]`,
  // Small, next to what it changes
  link: "inline-flex items-center gap-1 rounded py-2 font-semibold text-brand hover:text-brand-dark hover:underline",
};

// A button or, with `to`, a link that looks the same
const Button = ({ variant = "primary", to, state, type = "button", className = "", children, ...props }) => {
  const style = `${VARIANTS[variant]} disabled:cursor-not-allowed disabled:opacity-60 ${className}`;
  return to ? (
    <Link to={to} state={state} className={style} {...props}>
      {children}
    </Link>
  ) : (
    <button type={type} className={style} {...props}>
      {children}
    </button>
  );
};

Button.propTypes = {
  variant: PropTypes.oneOf(Object.keys(VARIANTS)),
  to: PropTypes.string,
  state: PropTypes.object,
  type: PropTypes.oneOf(["button", "submit"]),
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default Button;
