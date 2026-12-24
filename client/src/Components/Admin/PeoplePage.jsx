import { useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FiUserPlus } from "react-icons/fi";
import DoctorContext from "../../context/DoctorContext";
import Alert from "../../helpers/atoms/Alert";
import Button from "../../helpers/atoms/Button";
import InputComponent from "../../helpers/atoms/InputComponent";
import PageHeader from "../../helpers/atoms/PageHeader";
import PersonCard from "../../helpers/atoms/PersonCard";
import Spinner from "../../helpers/atoms/Spinner";
import { plain } from "../../utils/text";

// Everyone of a kind (patients or doctors), with a search and the form to add one.
// `load(token)` returns them as { id, name, image, details, isActive }, and must be the same on every render
const PeoplePage = ({ title, singular, load, Form }) => {
  const { authData } = useContext(DoctorContext);
  const [result, setResult] = useState({ status: "loading" });
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(null);
  const token = authData?.token;

  const loadPeople = useCallback(async () => {
    if (!token) return;
    setResult({ status: "loading" });
    try {
      const people = await load(token);
      setResult({ status: "ready", people: people.sort((a, b) => a.name.localeCompare(b.name, "es")) });
    } catch (error) {
      console.error(error);
      setResult({ status: "error" });
    }
  }, [load, token]);

  useEffect(() => {
    loadPeople();
  }, [loadPeople]);

  const showForm = (isShown) => {
    setIsAdding(isShown);
    window.scrollTo(0, 0);
  };

  const handleSaved = ({ name, email }) => {
    setAdded(`${name} ya tiene su cuenta. La contraseña se envía a ${email}: pedile que te confirme que le llegó.`);
    setSearch("");
    showForm(false);
    loadPeople();
  };

  if (isAdding) {
    return (
      <section>
        <h1 className='mb-6 text-xl font-semibold text-gray-800'>Agregar {singular}</h1>
        <Form onSaved={handleSaved} onCancel={() => showForm(false)} />
      </section>
    );
  }

  const renderPeople = () => {
    if (result.status === "loading") return <Spinner />;
    if (result.status === "error") {
      return (
        <>
          <Alert type='error' message={`No pudimos cargar los ${title.toLowerCase()}.`} />
          <Button variant='link' onClick={loadPeople}>
            Reintentar
          </Button>
        </>
      );
    }
    if (result.people.length === 0) return <p className='text-gray-600'>Todavía no hay {title.toLowerCase()}.</p>;

    const wanted = plain(search);
    const found = result.people.filter(({ name, details }) => [name, ...details].some((text) => plain(text).includes(wanted)));
    return (
      <>
        <InputComponent
          name='search'
          type='search'
          label={`Buscar ${singular} por nombre, documento o correo`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <ul className='mt-5 flex flex-col gap-3'>
          {found.map(({ id, name, image, details, isActive }) => (
            <li key={id}>
              <PersonCard image={image} name={name} details={details}>
                {!isActive && (
                  <span className='rounded-full bg-gray-100 px-2 py-0.5 text-sm font-medium text-gray-600'>
                    Cuenta desactivada
                  </span>
                )}
              </PersonCard>
            </li>
          ))}
        </ul>
        {found.length === 0 && <p className='text-gray-600'>No encontramos a nadie con esos datos.</p>}
      </>
    );
  };

  return (
    <section>
      <PageHeader text={title} />
      <div className='mb-5 flex flex-col gap-4'>
        {added && <Alert type='success' message={added} />}
        <Button
          onClick={() => {
            setAdded(null);
            showForm(true);
          }}
        >
          <FiUserPlus aria-hidden='true' />
          Agregar {singular}
        </Button>
      </div>
      {renderPeople()}
    </section>
  );
};

PeoplePage.propTypes = {
  title: PropTypes.string.isRequired,
  singular: PropTypes.string.isRequired,
  load: PropTypes.func.isRequired,
  Form: PropTypes.elementType.isRequired,
};

export default PeoplePage;
