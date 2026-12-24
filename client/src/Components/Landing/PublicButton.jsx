import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 py-2 text-center font-semibold transition-colors";

const VARIANTS = {
  primary: `${BASE} bg-landing-violet text-white hover:bg-landing-violet-dark`,
  outline: `${BASE} border-2 border-landing-violet bg-white text-landing-violet hover:bg-[#F1ECF8]`,
};

// The button of the public pages, in the violet of the original landing
const PublicButton = ({ variant = "primary", to, className = "", children, ...props }) => {
  const style = `${VARIANTS[variant]} ${className}`;
  return to ? (
    <Link to={to} className={style} {...props}>
      {children}
    </Link>
  ) : (
    <button type='button' className={style} {...props}>
      {children}
    </button>
  );
};

PublicButton.propTypes = {
  variant: PropTypes.oneOf(Object.keys(VARIANTS)),
  to: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default PublicButton;
