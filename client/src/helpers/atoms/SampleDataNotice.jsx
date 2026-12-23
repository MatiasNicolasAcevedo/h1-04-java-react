import PropTypes from "prop-types";
import { FiInfo } from "react-icons/fi";

// For the pages that do not have real data yet: nobody should take a health decision with an example
const SampleDataNotice = ({ children = "Datos de ejemplo: esta sección todavía no usa información real." }) => (
  <p className='mb-5 flex items-start gap-2 rounded-[10px] border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900'>
    <FiInfo className='mt-0.5 h-4 w-4 shrink-0' aria-hidden='true' />
    <span>{children}</span>
  </p>
);

SampleDataNotice.propTypes = {
  children: PropTypes.node,
};

export default SampleDataNotice;
