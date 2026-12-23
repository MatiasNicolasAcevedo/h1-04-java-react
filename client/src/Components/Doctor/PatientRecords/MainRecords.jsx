import PropTypes from "prop-types";
import consultation1 from "../../../Assets/Imgs/imgConsultation1.svg";
import consultation2 from "../../../Assets/Imgs/imgConsultation2.svg";
import consultation3 from "../../../Assets/Imgs/imgConsultation3.svg";
import consultation4 from "../../../Assets/Imgs/imgConsultation4.svg";
import Tile from "../../../helpers/atoms/Tile";

export default function MainRecords({ patient }) {
  return (
    <div className='grid grid-cols-2 gap-4'>
      <Tile to='/medicalHistory' state={{ patient }} tone='teal' image={consultation2} label='Historia clínica' />
      <Tile to='/treatmentFollowUp' state={{ patient }} tone='orange' image={consultation1} label='Tratamiento' />
      <Tile to='/patientStudy' state={{ patient }} tone='purple' image={consultation3} label='Estudios' />
      <Tile to='/patientMedication' state={{ patient }} tone='pink' image={consultation4} label='Medicación' />
    </div>
  );
}

MainRecords.propTypes = {
  patient: PropTypes.object,
};
