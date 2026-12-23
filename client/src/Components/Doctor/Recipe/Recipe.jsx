/* eslint-disable react/prop-types */
import { useCallback, useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import { getMedications } from "../../../services/prescriptionServices";
import Alert from "../../../helpers/atoms/Alert";
import InputComponent from "../../../helpers/atoms/InputComponent";
import Spinner from "../../../helpers/atoms/Spinner";
import DoctorHeader from "../DoctorHeader/DoctorHeader";

const NEW_TREATMENT = "new";

// The same limits as the API
const MAX_INDICATIONS = 255;
const ALLOWED_TEXT = /^[\p{L}\p{N}\s,.:/%()-]+$/u;
// Pasted text can bring other kinds of spaces, which the API rejects
const clean = (value) => value.trim().replace(/\s+/g, " ");
const checkText = (value, max) => {
  if (clean(value).length > max) return `No puede superar los ${max} caracteres`;
  if (!ALLOWED_TEXT.test(value)) return "Usá solo letras, números y , . : / % ( ) -";
};

const emptyForm = {
  medicationId: "",
  dose: "",
  frequency: "",
  duration: "",
  extra: "",
  treatmentId: "",
  treatmentName: "",
  treatmentIndications: "",
};

// The API has no field for the duration: it is the first thing in the indications
const indicationsOf = ({ duration, extra }) => `Duración: ${duration.trim()}. ${extra.trim()}`;

const validate = (form) => {
  const isNewTreatment = form.treatmentId === NEW_TREATMENT;
  const required = ["medicationId", "dose", "frequency", "duration", "extra", "treatmentId"];
  if (isNewTreatment) required.push("treatmentName", "treatmentIndications");

  const errors = {};
  const add = (field, message) => {
    if (message && !errors[field]) errors[field] = message;
  };
  required.forEach((field) => add(field, form[field].trim() ? null : "Este campo es obligatorio"));
  add("dose", checkText(form.dose, 50));
  add("frequency", checkText(form.frequency, 100));
  if (indicationsOf(form).length > MAX_INDICATIONS) {
    add("extra", `La duración y las indicaciones no pueden superar los ${MAX_INDICATIONS} caracteres en total`);
  }
  if (isNewTreatment) {
    add("treatmentName", checkText(form.treatmentName, 100));
    if (form.treatmentIndications.trim().length > 5000) {
      add("treatmentIndications", "No puede superar los 5000 caracteres");
    }
  }
  return errors;
};

const FieldError = ({ message }) => (message ? <p className='text-red-500'>{message}</p> : null);

const Select = ({ name, label, value, onChange, children }) => (
  <div>
    <label htmlFor={name} className='block text-sm font-medium'>
      {label}
    </label>
    <select
      id={name}
      value={value}
      onChange={onChange}
      className='w-full border-2 border-gray-300 bg-white rounded-[10px] py-2 px-3'
    >
      <option value=''>Elegí una opción</option>
      {children}
    </select>
  </div>
);

export default function Recipe() {
  const { authData, consultationPatient: patient, fetchPatientById } = useContext(DoctorContext);
  const [medications, setMedications] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const token = authData?.token;
  const patientId = patient?.id;

  const loadOptions = useCallback(async () => {
    if (!token || !patientId) return;
    setStatus("loading");
    try {
      const [allMedications, data] = await Promise.all([getMedications(token), fetchPatientById(patientId)]);
      setMedications(
        allMedications
          .filter(({ active }) => active !== false)
          .sort((a, b) => a.medicationName.localeCompare(b.medicationName))
      );
      setTreatments(data.patient.treatments.filter(({ active }) => active !== false));
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  }, [token, patientId, fetchPatientById]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const fieldProps = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  });

  const selectedTreatment = treatments.find(({ id }) => String(id) === form.treatmentId);
  const previousPrescriptions = (selectedTreatment?.medicalPrescriptions || []).filter(
    ({ active }) => active !== false
  );

  const handleSubmit = () => {
    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const medication = medications.find(({ medicationId }) => String(medicationId) === form.medicationId);
    navigate("/doctorRecipeRegister", {
      state: {
        patient: { id: patient.id, name: patient.name },
        medicationName: medication.medicationName,
        prescription: {
          medicationId: medication.medicationId,
          doseSize: clean(form.dose),
          doseFrequency: clean(form.frequency),
          indications: indicationsOf(form),
        },
        treatment: selectedTreatment
          ? { id: selectedTreatment.id, treatmentName: selectedTreatment.treatmentName }
          : { treatmentName: clean(form.treatmentName), indications: form.treatmentIndications.trim() },
      },
    });
  };

  // Opened by its address or after a reload, there is no patient to prescribe to
  if (!patient) return <Navigate to='/doctorPatient' replace />;
  if (status === "loading") return <Spinner />;
  if (status === "error")
    return (
      <div>
        <DoctorHeader text={"Receta medica"} />
        <Alert type='error' message='No pudimos cargar los medicamentos y tratamientos. Probá de nuevo en unos minutos.' />
        <button onClick={loadOptions} className='start-consultation'>
          Reintentar
        </button>
      </div>
    );

  return (
    <div className='flex flex-col justify-between h-full'>
      <div>
        <DoctorHeader text={"Receta medica"} />
        <h2 className='font-bold mb-3'>{patient.name}</h2>
        <div className='bg-white rounded-[10px] p-5 shadow-xl gap-4 flex flex-col mb-5'>
          <Select label='Medicamento' {...fieldProps("medicationId")}>
            {medications.map(({ medicationId, medicationName }) => (
              <option key={medicationId} value={medicationId}>
                {medicationName}
              </option>
            ))}
          </Select>
          <FieldError message={errors.medicationId} />
          <InputComponent label='Dosis' {...fieldProps("dose")} />
          <FieldError message={errors.dose} />
          <InputComponent label='Frecuencia' {...fieldProps("frequency")} />
          <FieldError message={errors.frequency} />
          <InputComponent label='Duración' {...fieldProps("duration")} />
          <FieldError message={errors.duration} />
          <div>
            <label htmlFor='extra' className='text-sm font-medium'>
              Indicaciones extras
            </label>
            <textarea
              id='extra'
              {...fieldProps("extra")}
              className='w-full border mt-0 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary-500'
            />
            <FieldError message={errors.extra} />
          </div>

          <Select label='Tratamiento' {...fieldProps("treatmentId")}>
            {treatments.map(({ id, treatmentName }) => (
              <option key={id} value={id}>
                {treatmentName}
              </option>
            ))}
            <option value={NEW_TREATMENT}>Nuevo tratamiento</option>
          </Select>
          <FieldError message={errors.treatmentId} />
          {previousPrescriptions.length > 0 && (
            <div className='text-sm'>
              <p className='font-medium'>Recetas de este tratamiento</p>
              <ul>
                {previousPrescriptions.map(({ id, medication, doseSize, doseFrequency }) => (
                  <li key={id}>
                    {medication.medicationName}, {doseSize}, {doseFrequency}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {form.treatmentId === NEW_TREATMENT && (
            <>
              <InputComponent label='Nombre del tratamiento' {...fieldProps("treatmentName")} />
              <FieldError message={errors.treatmentName} />
              <InputComponent label='Indicaciones del tratamiento' {...fieldProps("treatmentIndications")} />
              <FieldError message={errors.treatmentIndications} />
            </>
          )}
        </div>
      </div>
      <button
        onClick={handleSubmit}
        className='w-full bg-blueColorClear font-semibold rounded-[10px] py-2 text-center text-white'
      >
        Revisar receta
      </button>
    </div>
  );
}
