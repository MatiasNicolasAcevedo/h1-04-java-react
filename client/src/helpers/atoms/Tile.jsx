import PropTypes from "prop-types";
import { Link } from "react-router-dom";

// The color of each area, the same for the patient and for the doctor
const TONES = {
  teal: "bg-[#03A8AB26] text-[#0B6668]",
  orange: "bg-[#FF8A5B26] text-[#9A3F14]",
  purple: "bg-[#8163B026] text-[#5C4282]",
  pink: "bg-[#EA526F26] text-[#A82440]",
  blue: "bg-brand-soft text-brand-dark",
};

const BASE = "flex flex-col items-center justify-center gap-3 min-h-32 rounded-[10px] p-4 text-center font-semibold";

// A big shortcut to a section. Without `to`, the section does not exist yet
const Tile = ({ label, image, tone = "blue", to, state }) =>
  to ? (
    <Link to={to} state={state} className={`${BASE} ${TONES[tone]} transition hover:brightness-95`}>
      <img src={image} alt='' className='h-8 w-8 object-contain' />
      <span>{label}</span>
    </Link>
  ) : (
    <div className={`${BASE} bg-gray-100 text-gray-600`}>
      <img src={image} alt='' className='h-8 w-8 object-contain grayscale opacity-60' />
      <span>
        {label}
        <span className='block text-sm font-normal'>Próximamente</span>
      </span>
    </div>
  );

Tile.propTypes = {
  label: PropTypes.string.isRequired,
  image: PropTypes.string.isRequired,
  tone: PropTypes.oneOf(Object.keys(TONES)),
  to: PropTypes.string,
  state: PropTypes.object,
};

export default Tile;
