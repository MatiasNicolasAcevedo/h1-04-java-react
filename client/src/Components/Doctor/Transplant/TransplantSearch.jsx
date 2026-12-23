import { useState } from "react";
import PropTypes from "prop-types";
import img from "../../../Assets/Imgs/userProfileIMG.png";
import PersonCard from "../../../helpers/atoms/PersonCard";
import donorData from "./donorData";
import TransplantPage from "./TransplantPage";

// Which blood each patient can receive
const isCompatible = (bloodType1, bloodType2) => {
  const compatibleBloodTypes = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["A-", "O-"],
    "A+": ["A-", "A+", "O-", "O+"],
    "B-": ["B-", "O-"],
    "B+": ["B-", "B+", "O-", "O+"],
    "AB-": ["AB-", "A-", "B-", "O-"],
    "AB+": ["AB-", "AB+", "A-", "A+", "B-", "B+", "O-", "O+"],
  };
  return compatibleBloodTypes[bloodType1].includes(bloodType2);
};

const MIN_AGE = 0;
const MAX_AGE = 100;
const AGE_STEP = 10;

const Filter = ({ active, onClick, children }) => (
  <button
    type='button'
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-full border px-4 py-2.5 font-medium ${
      active ? "border-brand bg-brand text-white" : "border-gray-300 bg-white text-gray-700 hover:border-brand"
    }`}
  >
    {children}
  </button>
);

Filter.propTypes = {
  active: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

const AgeLimit = ({ label, value, min, max, onChange }) => (
  <div className='flex items-center gap-3'>
    <span className='text-sm text-gray-600'>{label}</span>
    {[-AGE_STEP, AGE_STEP].map((step) => (
      <button
        key={step}
        type='button'
        onClick={() => onChange(value + step)}
        disabled={value + step < min || value + step > max}
        aria-label={`${step < 0 ? "Bajar" : "Subir"} la edad: ${label.toLowerCase()} ${value} años`}
        className={`flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-lg font-semibold text-brand-dark disabled:opacity-40 ${
          step > 0 ? "order-last" : ""
        }`}
      >
        {step < 0 ? "−" : "+"}
      </button>
    ))}
    <span className='w-16 text-center font-medium'>{value} años</span>
  </div>
);

AgeLimit.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  min: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

const Donors = ({ patient }) => {
  const [byBlood, setByBlood] = useState(true);
  const [byOrgan, setByOrgan] = useState(false);
  const [byAge, setByAge] = useState(false);
  const [[from, to], setAges] = useState([MIN_AGE, MAX_AGE]);

  const donors = donorData.filter(
    (donor) =>
      (!byBlood || isCompatible(patient.tipo_sangre, donor.tipo_sangre)) &&
      (!byOrgan || donor.organo_donante === patient.organo_necesario) &&
      (!byAge || (donor.edad >= from && donor.edad <= to))
  );

  return (
    <>
      <PersonCard
        image={img}
        name={patient.nombre}
        details={[
          `Edad: ${patient.edad} años · Grupo ${patient.tipo_sangre}`,
          `Órgano necesario: ${patient.organo_necesario}`,
        ]}
      />

      <h2 className='mb-3 mt-6 font-semibold text-gray-800'>Filtrar donantes por</h2>
      <div className='flex flex-wrap gap-3'>
        <Filter active={byBlood} onClick={() => setByBlood(!byBlood)}>
          Grupo sanguíneo
        </Filter>
        <Filter active={byOrgan} onClick={() => setByOrgan(!byOrgan)}>
          Órgano
        </Filter>
        <Filter active={byAge} onClick={() => setByAge(!byAge)}>
          Edad
        </Filter>
      </div>
      {byAge && (
        <div className='mt-4 flex flex-wrap gap-x-8 gap-y-3 rounded-[10px] border border-gray-200 bg-white p-4'>
          <AgeLimit label='Desde' value={from} min={MIN_AGE} max={to - AGE_STEP} onChange={(age) => setAges([age, to])} />
          <AgeLimit label='Hasta' value={to} min={from + AGE_STEP} max={MAX_AGE} onChange={(age) => setAges([from, age])} />
        </div>
      )}

      <h2 className='mb-3 mt-6 font-semibold text-gray-800' aria-live='polite'>
        Donantes ({donors.length})
      </h2>
      <div className='flex flex-col gap-3'>
        {donors.map((donor) => (
          <PersonCard
            key={donor.nombre}
            image={img}
            name={donor.nombre}
            details={[`Edad: ${donor.edad} años · Grupo ${donor.tipo_sangre}`, `Órgano disponible: ${donor.organo_donante}`]}
          />
        ))}
        {donors.length === 0 && <p className='text-gray-600'>Ningún donante cumple con estos filtros.</p>}
      </div>
    </>
  );
};

Donors.propTypes = {
  patient: PropTypes.object.isRequired,
};

const TransplantSearch = () => (
  <TransplantPage title='Búsqueda de donantes'>{(patient) => <Donors patient={patient} />}</TransplantPage>
);

export default TransplantSearch;
