import treatment from "../../../Assets/Imgs/treatmentBlue.svg";
import medicalHistory from "../../../Assets/Imgs/historyBlue.svg";
import studies from "../../../Assets/Imgs/studyDoctor.svg";
import medication from "../../../Assets/Imgs/medicationGreen.svg";
import exercise from "../../../Assets/Imgs/running.svg";
import nutrition from "../../../Assets/Imgs/apple.svg";
import Tile from "../../../helpers/atoms/Tile";
import PatientHeader from "../PatientHeader/PatientHeader";

const Treatments = () => (
  <section className='max-w-2xl'>
    <PatientHeader text='Tratamiento' />
    <div className='grid grid-cols-2 gap-4 sm:grid-cols-3'>
      <Tile label='Tratamiento' image={treatment} tone='teal' to='/treatment-treatment' />
      <Tile label='Historia clínica' image={medicalHistory} tone='teal' to='/treatment-clinical-history' />
      <Tile label='Estudios' image={studies} tone='purple' to='/treatment-studies' />
      <Tile label='Medicación' image={medication} tone='teal' to='/treatment-medication' />
      <Tile label='Actividad física' image={exercise} tone='orange' to='/treatment-physical-activity' />
      <Tile label='Nutrición' image={nutrition} tone='pink' to='/treatment-nutrition' />
    </div>
  </section>
);

export default Treatments;
