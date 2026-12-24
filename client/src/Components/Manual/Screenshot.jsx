import PropTypes from "prop-types";

// Both come from e2e/manual/screenshots.spec.js. With the size, the page does not move while they load
const SIZES = {
  desktop: { width: 2048, height: 1280 },
  mobile: { width: 750, height: 1624 },
};

const Shot = ({ name, size, alt, className }) => {
  const src = `/manual-images/${name}-${size}.webp`;
  return (
    <a href={src} target='_blank' rel='noopener' className={`overflow-hidden border border-gray-200 bg-white shadow-md ${className}`}>
      <img src={src} alt={alt} {...SIZES[size]} loading='lazy' className='h-auto w-full' />
    </a>
  );
};

Shot.propTypes = {
  name: PropTypes.string.isRequired,
  size: PropTypes.oneOf(Object.keys(SIZES)).isRequired,
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
};

// On a phone, only what is seen on a phone. Next to each other, the widths give both the same height
const Screenshot = ({ name, alt }) => (
  <figure className='mt-6'>
    <div className='flex items-start justify-center gap-4'>
      <Shot name={name} size='desktop' alt={alt} className='hidden rounded-[10px] sm:block sm:w-[77%] print:block print:w-[77%]' />
      <Shot name={name} size='mobile' alt={`${alt}, en el celular`} className='w-64 rounded-[24px] sm:w-[22%] sm:rounded-[14px] print:w-[22%]' />
    </div>
    <figcaption className='mt-2 text-center text-sm text-gray-600 print:hidden'>Tocá la imagen para verla más grande.</figcaption>
  </figure>
);

Screenshot.propTypes = {
  name: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
};

export default Screenshot;
