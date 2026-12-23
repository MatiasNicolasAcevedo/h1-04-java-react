import { getImageById } from "../../Assets/images";
import { getAllPatients } from "../../services/adminService";
import PatientForm from "./PatientForm";
import PeoplePage from "./PeoplePage";
import { personOf } from "./person";

const load = async (token) =>
  (await getAllPatients(token)).map(({ id, user, financierName }) => {
    const { document, email, ...person } = personOf(user);
    return { id, ...person, image: getImageById(id), details: [document, email, financierName].filter(Boolean) };
  });

const Patients = () => <PeoplePage title='Pacientes' singular='paciente' load={load} Form={PatientForm} />;

export default Patients;
