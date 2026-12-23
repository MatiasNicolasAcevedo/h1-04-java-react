const Spinner = () => (
  <div role='status' aria-label='Cargando' className='flex justify-center items-center min-h-[40vh]'>
    <div className='w-12 h-12 border-4 border-brand-soft border-t-brand rounded-full animate-spin'></div>
  </div>
);

export default Spinner;
