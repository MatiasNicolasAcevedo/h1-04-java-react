import PropTypes from "prop-types";
import { FiExternalLink } from "react-icons/fi";

// A link to another site, in a new tab
const ExternalLink = ({ href, className = "", children }) => (
  <a
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    className={`inline-flex min-h-10 items-center gap-2 font-semibold text-landing-violet underline underline-offset-4 hover:text-landing-violet-dark ${className}`}
  >
    {children}
    <FiExternalLink aria-hidden='true' className='shrink-0' />
    <span className='sr-only'>(abre en otra pestaña)</span>
  </a>
);

ExternalLink.propTypes = {
  href: PropTypes.string.isRequired,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default ExternalLink;
