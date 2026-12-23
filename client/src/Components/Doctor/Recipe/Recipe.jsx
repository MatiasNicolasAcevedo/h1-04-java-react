import { useCallback, useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import DoctorContext from "../../../context/DoctorContext";
import { getMedications } from "../../../services/prescriptionServices";
import Button from "../../../helpers/atoms/Button";
import { FIELD_STYLE, LABEL_STYLE } from "../../../helpers/atoms/fieldStyle";
import Alert from "../../../helpers/atoms/Alert";
import FieldError from "../../../helpers/atoms/FieldError";
import InputComponent from "../../../helpers/atoms/InputComponent";
import SelectComponent from "../../../helpers/atoms/SelectComponent";
import Spinner from "../../../helpers/atoms/Spinner";
import DoctorHeader from "../DoctorHeader/DoctorHeader";
import PatientBanner from "../PatientBanner/PatientBanner";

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
const indicationsOf = ({ duration, extra }) => `Duración: ${duration.trim()}. ${extra.trim()}`.trim();

const validate = (form) => {
  const isNewTreatment = form.treatmentId === NEW_TREATMENT;
  const required = ["medicationId", "dose", "frequency", "duration", "treatmentId"];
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
        <DoctorHeader text={"Receta médica"} />
        <Alert type='error' message='No pudimos cargar los medicamentos y tratamientos. Probá de nuevo en unos minutos.' />
        <Button onClick={loadOptions} className='mt-5'>
          Reintentar
        </Button>
      </div>
    );

  return (
    <div>
      <div>
        <DoctorHeader text={"Receta médica"} />
        <PatientBanner patient={patient} />
        <div className='mb-5 flex flex-col gap-4 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'>
          <div>
            <SelectComponent label='Medicamento' {...fieldProps("medicationId")}>
              {medications.map(({ medicationId, medicationName }) => (
                <option key={medicationId} value={medicationId}>
                  {medicationName}
                </option>
              ))}
            </SelectComponent>
            <FieldError message={errors.medicationId} />
          </div>
          <div>
            <InputComponent label='Dosis' {...fieldProps("dose")} />
            <FieldError message={errors.dose} />
          </div>
          <div>
            <InputComponent label='Frecuencia' {...fieldProps("frequency")} />
            <FieldError message={errors.frequency} />
          </div>
          <div>
            <InputComponent label='Duración' {...fieldProps("duration")} />
            <FieldError message={errors.duration} />
          </div>
          <div>
            <label htmlFor='extra' className={LABEL_STYLE}>
              Indicaciones extras (opcional)
            </label>
            <textarea
              id='extra'
              {...fieldProps("extra")}
              rows={3}
              className={FIELD_STYLE}
            />
            <FieldError message={errors.extra} />
          </div>

          <div>
            <SelectComponent label='Tratamiento' {...fieldProps("treatmentId")}>
              {treatments.map(({ id, treatmentName }) => (
                <option key={id} value={id}>
                  {treatmentName}
                </option>
              ))}
              <option value={NEW_TREATMENT}>Nuevo tratamiento</option>
            </SelectComponent>
            <FieldError message={errors.treatmentId} />
          </div>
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
              <div>
                <InputComponent label='Nombre del tratamiento' {...fieldProps("treatmentName")} />
                <FieldError message={errors.treatmentName} />
              </div>
              <div>
                <InputComponent label='Indicaciones del tratamiento' {...fieldProps("treatmentIndications")} />
                <FieldError message={errors.treatmentIndications} />
              </div>
            </>
          )}
        </div>
      </div>
      <Button onClick={handleSubmit}>Revisar receta</Button>
    </div>
  );
}
