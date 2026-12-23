import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";

const BASE = "flex w-full items-center gap-4 rounded-[10px] border border-gray-200 bg-white p-4 shadow-sm";

// Someone in a list, with the photo, the name and a few details. With `to`, it opens their page
const PersonCard = ({ image, name, details = [], to, state, children }) => {
  const content = (
    <>
      <img src={image} alt='' className='h-12 w-12 shrink-0 rounded-full object-cover' />
      <div className='min-w-0 flex-1'>
        <p className='font-semibold text-gray-800'>{name}</p>
        {details.map((detail) => (
          <p key={detail} className='text-sm text-gray-600'>
            {detail}
          </p>
        ))}
        {children && <div className='mt-1'>{children}</div>}
      </div>
    </>
  );
  return to ? (
    <Link to={to} state={state} className={`${BASE} transition-colors hover:border-brand`}>
      {content}
      <FiChevronRight className='h-5 w-5 shrink-0 text-gray-500' aria-hidden='true' />
    </Link>
  ) : (
    <div className={BASE}>{content}</div>
  );
};

PersonCard.propTypes = {
  image: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  details: PropTypes.arrayOf(PropTypes.string),
  to: PropTypes.string,
  state: PropTypes.object,
  children: PropTypes.node,
};

export default PersonCard;
