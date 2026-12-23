import img from "../../../Assets/Imgs/userProfileIMG.png";
import PersonCard from "../../../helpers/atoms/PersonCard";
import SampleDataNotice from "../../../helpers/atoms/SampleDataNotice";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import data from "./transplantData";

const TransplantHome = () => (
  <section>
    <DoctorHeader text='Trasplante cruzado' />
    <SampleDataNotice />
    <div className='flex flex-col gap-3'>
      {data.map((patient, index) => (
        <PersonCard
          key={patient.nombre}
          to={`/transplantProfile/${index}`}
          image={img}
          name={patient.nombre}
          details={[`Órgano necesario: ${patient.organo_necesario}`]}
        />
      ))}
    </div>
  </section>
);

export default TransplantHome;
