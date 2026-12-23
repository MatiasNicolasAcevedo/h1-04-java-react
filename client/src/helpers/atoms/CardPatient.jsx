import { useNavigate } from "react-router-dom";
import { getImageById } from "../../Assets/images";
import {
  formatHour,
  translateAppointmentType,
} from "../../utils/hourMapping";
import PropTypes from "prop-types";
import AppointmentStatus from "./AppointmentStatus";

export default function CardPatient(props) {
  const navigate = useNavigate();
  const image = getImageById(props.id); // Obtén la imagen basada en el ID del paciente

  const handleClick = () => {
    navigate("/previous-consultation", {
      state: {
        patient: {
          ...props,
          image, // Asegúrate de pasar la imagen
        },
      },
    });
  };

  return (
    <button
      type='button'
      onClick={handleClick}
      className='flex gap-2 items-center w-full text-left'
    >
      <div className='text-blue-700 w-24 shrink-0 border-l-2 border-blue-500 pl-3'>
        {formatHour(props.time)}
      </div>
      <div className='flex bg-white w-full shadow-md items-center space-x-4 p-3 rounded mb-2'>
        <div className='bg-purple-300 text-white rounded-full w-10 h-10 shrink-0 flex items-center justify-center'>
          <img src={image} alt='Patient' />
        </div>
        <div>
          <div className='text-blue-600'>{props.name}</div>
          <p className='text-sm text-gray-500'>{translateAppointmentType(props.description)}</p>
          <div className='mt-1'>
            <AppointmentStatus status={props.status} date={props.date} />
          </div>
        </div>
      </div>
    </button>
  );
}

CardPatient.propTypes = {
  id: PropTypes.number,
  appointmentId: PropTypes.number,
  status: PropTypes.string,
  time: PropTypes.string,
  name: PropTypes.string,
  date: PropTypes.string,
  description: PropTypes.string,
};
