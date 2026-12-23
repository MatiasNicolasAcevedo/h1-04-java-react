import PropTypes from "prop-types";
import { Navigate, useParams } from "react-router-dom";
import SampleDataNotice from "../../../helpers/atoms/SampleDataNotice";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import data from "./transplantData";

// What the pages of one patient share. `children` receives the patient and the id
const TransplantPage = ({ title, children }) => {
  const { id } = useParams();
  const patient = data[id];

  if (!patient) return <Navigate to='/transplantHome' replace />;

  return (
    <section>
      <DoctorHeader text={title} />
      <SampleDataNotice />
      {children(patient, id)}
    </section>
  );
};

TransplantPage.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.func.isRequired,
};

export default TransplantPage;
