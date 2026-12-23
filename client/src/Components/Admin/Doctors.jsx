import { getImageById } from "../../Assets/images";
import { getAllDoctors } from "../../services/adminService";
import { translateSpecialty } from "../../utils/hourMapping";
import DoctorForm from "./DoctorForm";
import PeoplePage from "./PeoplePage";
import { personOf } from "./person";

const load = async (token) =>
  (await getAllDoctors(token)).map(({ doctorId, user, specialties, licenceNumber }) => {
    const { document, email, ...person } = personOf(user);
    return {
      id: doctorId,
      ...person,
      image: getImageById(), // The photos are of the patients
      details: [specialties.map(translateSpecialty).join(", "), `Matrícula ${licenceNumber}`, document, email].filter(Boolean),
    };
  });

const Doctors = () => <PeoplePage title='Médicos' singular='médico' load={load} Form={DoctorForm} />;

export default Doctors;
