import PropTypes from "prop-types";

// Real screens of the app inside a phone or a laptop (made with e2e/landing-screens.mjs)
const Phone = ({ className = "", ...image }) => (
  <div className={`rounded-[13%/6%] bg-[#1A1A1A] p-1 shadow-xl sm:p-1.5 ${className}`}>
    <img {...image} width='780' height='1688' className='h-auto w-full rounded-[11%/5%]' />
  </div>
);

const Laptop = ({ className = "", ...image }) => (
  <div className={className}>
    <div className='mx-[5%] rounded-t-2xl bg-[#1A1A1A] p-[1.4%] pb-0'>
      <img {...image} width='2240' height='1400' className='h-auto w-full rounded-t-lg' />
    </div>
    <div className='h-3 rounded-b-2xl bg-[#C9C5C2] shadow-xl sm:h-4' />
  </div>
);

const props = {
  src: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
};
Phone.propTypes = props;
Laptop.propTypes = props;

export { Laptop, Phone };
