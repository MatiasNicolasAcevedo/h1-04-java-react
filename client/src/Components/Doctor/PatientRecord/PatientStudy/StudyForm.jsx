import { useContext, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../../../context/DoctorContext";
import Alert from "../../../../helpers/atoms/Alert";
import FieldError from "../../../../helpers/atoms/FieldError";
import InputComponent from "../../../../helpers/atoms/InputComponent";
import SelectComponent from "../../../../helpers/atoms/SelectComponent";
import { uploadPatientFile } from "../../../../services/patientServices";
import { today } from "../../../../utils/dates";
import { FILE_TYPES, MAX_FILE_MB } from "../../../../utils/files";
import { studyTypes } from "../../../../utils/studies";

const MAX_NAME = 100;
const ACCEPTED = Object.values(FILE_TYPES).map(({ mime }) => mime);
const WRONG_FILE = "El archivo tiene que ser un PDF o una imagen PNG o JPG";
const TOO_LARGE = `El archivo no puede superar los ${MAX_FILE_MB} MB`;

const checkFile = (file) => {
  if (!file) return "Elegí un archivo";
  if (!ACCEPTED.includes(file.type) || file.size === 0) return WRONG_FILE;
  if (file.size > MAX_FILE_MB * 1024 * 1024) return TOO_LARGE;
};

const checkName = (name) => {
  if (!name.trim()) return "Este campo es obligatorio";
  if (name.trim().length > MAX_NAME) return `No puede superar los ${MAX_NAME} caracteres`;
};

const checkDate = (date) => {
  if (!date) return "Este campo es obligatorio";
  if (date > today()) return "La fecha no puede ser futura";
};

const validate = ({ file, name, date, type }) => {
  const errors = {
    file: checkFile(file),
    name: checkName(name),
    date: checkDate(date),
    type: type ? undefined : "Este campo es obligatorio",
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};

const failureMessage = (status) => {
  // Without an answer the study may be saved: trying again could add it twice
  if (!status)
    return "No pudimos confirmar si el estudio se cargó. Antes de reintentar, volvé a entrar a «Estudios» y fijate si ya está.";
  return "No pudimos cargar el estudio. Probá de nuevo en unos minutos.";
};

const StudyForm = ({ patientId, onSaved, onCancel }) => {
  const { authData } = useContext(DoctorContext);
  const [form, setForm] = useState({ file: null, name: "", date: "", type: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // The message of a field goes away when it is corrected
  const change = (field, value) => {
    setForm({ ...form, [field]: value });
    setErrors({ ...errors, [field]: undefined });
  };

  const fieldProps = (name) => ({
    name,
    value: form[name],
    disabled: isSaving,
    onChange: (event) => change(name, event.target.value),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = validate(form);
    setErrors(newErrors);
    setFailure(null);
    if (Object.keys(newErrors).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(await uploadPatientFile(authData.token, patientId, { ...form, name: form.name.trim() }));
    } catch (error) {
      console.error(error);
      setIsSaving(false);
      if (error.status === 415) setErrors({ file: WRONG_FILE });
      else if (error.status === 413) setErrors({ file: TOO_LARGE });
      else setFailure(failureMessage(error.status));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label='Cargar estudio'
      className='bg-white rounded-[10px] p-5 shadow-xl gap-4 flex flex-col mb-5'
    >
      <div>
        <label htmlFor='file' className='block text-sm font-medium'>
          Archivo (PDF, PNG o JPG, hasta {MAX_FILE_MB} MB)
        </label>
        <input
          id='file'
          type='file'
          accept={ACCEPTED.join(",")}
          disabled={isSaving}
          onChange={(event) => change("file", event.target.files[0] || null)}
          className='w-full mt-1 text-sm'
        />
        <FieldError message={errors.file} />
      </div>
      <div>
        <InputComponent label='Nombre del estudio' {...fieldProps("name")} />
        <FieldError message={errors.name} />
      </div>
      <div>
        <InputComponent label='Fecha del estudio' type='date' {...fieldProps("date")} />
        <FieldError message={errors.date} />
      </div>
      <div>
        <SelectComponent label='Tipo de estudio' {...fieldProps("type")}>
          {Object.entries(studyTypes).map(([type, label]) => (
            <option key={type} value={type}>
              {label}
            </option>
          ))}
        </SelectComponent>
        <FieldError message={errors.type} />
      </div>
      {failure && <Alert type='error' message={failure} />}
      <button
        type='submit'
        disabled={isSaving}
        className='w-full bg-blueColorClear font-semibold rounded-[10px] py-2 text-white'
      >
        {isSaving ? "Guardando..." : "Guardar estudio"}
      </button>
      <button type='button' onClick={onCancel} disabled={isSaving} className='text-blueColor font-bold'>
        Cancelar
      </button>
    </form>
  );
};

StudyForm.propTypes = {
  patientId: PropTypes.number.isRequired,
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default StudyForm;
