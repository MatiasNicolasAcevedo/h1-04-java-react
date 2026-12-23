import { useState } from "react";
import PropTypes from "prop-types";
import Button from "../../../../helpers/atoms/Button";
import Alert from "../../../../helpers/atoms/Alert";
import FieldError from "../../../../helpers/atoms/FieldError";
import { LABEL_STYLE } from "../../../../helpers/atoms/fieldStyle";
import InputComponent from "../../../../helpers/atoms/InputComponent";
import SelectComponent from "../../../../helpers/atoms/SelectComponent";
import { today } from "../../../../utils/dates";
import { FILE_TYPES, MAX_FILE_MB } from "../../../../utils/files";
import { studyTypes } from "../../../../utils/studies";

const MAX_NAME = 100;
const ACCEPTED = Object.values(FILE_TYPES).map(({ mime }) => mime);
const WRONG_FILE = "El archivo tiene que ser un PDF o una imagen PNG o JPG";
const TOO_LARGE = `El archivo no puede superar los ${MAX_FILE_MB} MB`;

export const NOT_IN_RECORD = "Este estudio ya no está en la ficha: puede que alguien lo haya quitado.";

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

const validate = ({ file, name, date, type }, isNew) => {
  const errors = {
    file: isNew ? checkFile(file) : undefined,
    name: checkName(name),
    date: checkDate(date),
    type: type ? undefined : "Este campo es obligatorio",
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};

const failureMessage = (status, isNew) => {
  if (!isNew && status === 404) return NOT_IN_RECORD;
  if (!isNew) return "No pudimos guardar los cambios. Probá de nuevo en unos minutos.";
  // Without an answer the study may be saved: trying again could add it twice
  if (!status)
    return "No pudimos confirmar si el estudio se cargó. Antes de reintentar, volvé a entrar a «Estudios» y fijate si ya está.";
  return "No pudimos cargar el estudio. Probá de nuevo en unos minutos.";
};

// Adds a study or, with `study`, corrects its details: the file does not change.
// `save` receives the form and returns the saved study, which goes to `onSaved`.
// `isBusy` says that another change is in progress: this one has to wait.
const StudyForm = ({ study, save, isBusy, onSaved, onCancel }) => {
  const isNew = !study;
  const [form, setForm] = useState({ file: null, name: "", date: "", type: "", ...study });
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
    const newErrors = validate(form, isNew);
    setErrors(newErrors);
    setFailure(null);
    if (Object.keys(newErrors).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(await save({ ...form, name: form.name.trim() }));
    } catch (error) {
      console.error(error);
      setIsSaving(false);
      if (error.status === 415) setErrors({ file: WRONG_FILE });
      else if (error.status === 413) setErrors({ file: TOO_LARGE });
      else setFailure(failureMessage(error.status, isNew));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={isNew ? "Cargar estudio" : `Corregir ${study.name}`}
      className='mb-5 flex flex-col gap-4 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'
    >
      {isNew && (
        <div>
          <label htmlFor='file' className={LABEL_STYLE}>
            Archivo (PDF, PNG o JPG, hasta {MAX_FILE_MB} MB)
          </label>
          <input
            id='file'
            type='file'
            accept={ACCEPTED.join(",")}
            disabled={isSaving}
            onChange={(event) => change("file", event.target.files[0] || null)}
            className='w-full text-sm file:mr-3 file:rounded-[10px] file:border-0 file:bg-brand-soft file:px-4 file:py-2.5 file:font-semibold file:text-brand-dark'
          />
          <FieldError message={errors.file} />
        </div>
      )}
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
      <Button type='submit' disabled={isBusy || isSaving}>
        {isSaving ? "Guardando..." : isNew ? "Guardar estudio" : "Guardar cambios"}
      </Button>
      <Button variant='secondary' onClick={onCancel} disabled={isSaving}>
        Cancelar
      </Button>
    </form>
  );
};

StudyForm.propTypes = {
  study: PropTypes.shape({
    name: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }),
  save: PropTypes.func.isRequired,
  isBusy: PropTypes.bool.isRequired,
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default StudyForm;
