import { useContext, useEffect, useState } from "react";
import DoctorContext from "../../../context/DoctorContext";
import { getAppointmentByDoctor } from "../../../services/appointmentService";
import { getImageById } from "../../../Assets/images";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import Alert from "../../../helpers/atoms/Alert";
import InputComponent from "../../../helpers/atoms/InputComponent";
import PersonCard from "../../../helpers/atoms/PersonCard";
import Spinner from "../../../helpers/atoms/Spinner";

// "Gómez" is also found as "gomez"
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const PatientLists = () => {
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { authData } = useContext(DoctorContext);

  useEffect(() => {
    if (!authData) return;
    const loadPatients = async () => {
      try {
        const appointments = await getAppointmentByDoctor(authData.token, authData.id);
        // By id: two patients can have the same name
        const byId = new Map(appointments.map(({ patientId, fullnamePatient }) => [patientId, fullnamePatient]));
        setPatients(
          [...byId].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, "es"))
        );
        setError(null);
      } catch (err) {
        console.error(err);
        setError("No pudimos cargar tus pacientes. Probá de nuevo en unos minutos.");
      } finally {
        setLoading(false);
      }
    };

    loadPatients();
  }, [authData]);

  if (loading) return <Spinner />;
  if (error) return <Alert type='error' message={error} />;

  const found = patients.filter(({ name }) => plain(name).includes(plain(search.trim())));

  return (
    <section>
      <DoctorHeader text='Pacientes' />
      {patients.length === 0 ? (
        <p className='text-gray-600'>Todavía no tenés pacientes: aparecen acá cuando tienen un turno con vos.</p>
      ) : (
        <>
          <InputComponent
            name='search'
            type='search'
            label='Buscar paciente'
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <ul className='mt-5 flex flex-col gap-3'>
            {found.map((patient) => {
              const image = getImageById(patient.id);
              return (
                <li key={patient.id}>
                  <PersonCard image={image} name={patient.name} to='/patientRecord' state={{ patient: { ...patient, image } }} />
                </li>
              );
            })}
          </ul>
          {found.length === 0 && <p className='text-gray-600'>No encontramos pacientes con ese nombre.</p>}
        </>
      )}
    </section>
  );
};

export default PatientLists;
