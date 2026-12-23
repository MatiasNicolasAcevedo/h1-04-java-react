import { useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import DoctorContext from "../../context/DoctorContext";
import Alert from "../../helpers/atoms/Alert";
import Button from "../../helpers/atoms/Button";
import FieldError from "../../helpers/atoms/FieldError";
import InputComponent from "../../helpers/atoms/InputComponent";
import SelectComponent from "../../helpers/atoms/SelectComponent";
import Spinner from "../../helpers/atoms/Spinner";
import { getActiveFinanciers } from "../../services/adminService";
import { documentTypes, validatePerson } from "./person";

const EMPTY = { firstName: "", lastName: "", email: "", documentType: "", documentNumber: "", phone: "", idFinancier: "" };

const REPEATED = {
  "Email already exists.": ["email", "Ya hay una cuenta con este correo."],
  "Document number already exists.": ["documentNumber", "Ya hay una cuenta con este documento."],
  "Licence number already exists.": ["licenceNumber", "Ya hay un médico con esta matrícula."],
};

const failureMessage = (status) => {
  if (!status) return "Se cortó la conexión y puede que se haya guardado: buscá a la persona en la lista antes de probar otra vez.";
  // Also a 500: it is the answer when a new doctor repeats the email or the document of someone with another role
  return status < 500
    ? "No se guardó. Revisá los datos: puede que el correo o el documento ya estén en otra cuenta."
    : "No se guardó. Puede que el correo o el documento ya estén en otra cuenta, también de otro rol. Si no es eso, probá de nuevo en unos minutos.";
};

// The account of a new person. `extra` has the empty fields of one role, `validateExtra` checks them and `renderExtra` shows them
const PersonForm = ({ label, extra = {}, validateExtra = () => ({}), renderExtra, save, onSaved, onCancel }) => {
  const { authData } = useContext(DoctorContext);
  const [financiers, setFinanciers] = useState({ status: "loading" });
  const [form, setForm] = useState({ ...EMPTY, ...extra });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const token = authData?.token;

  const loadFinanciers = useCallback(async () => {
    setFinanciers({ status: "loading" });
    try {
      setFinanciers({ status: "ready", list: await getActiveFinanciers(token) });
    } catch (error) {
      console.error(error);
      setFinanciers({ status: "error" });
    }
  }, [token]);

  useEffect(() => {
    loadFinanciers();
  }, [loadFinanciers]);

  // The message of a field goes away when it is corrected
  const change = (name, value) => {
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: undefined });
  };

  const fieldProps = (name) => ({
    name,
    value: form[name],
    disabled: isSaving,
    onChange: (event) => change(name, event.target.value),
  });

  const input = (name, text, type) => (
    <div>
      <InputComponent label={text} type={type} {...fieldProps(name)} />
      <FieldError message={errors[name]} />
    </div>
  );

  const select = (name, text, options) => (
    <div>
      <SelectComponent label={text} {...fieldProps(name)}>
        {options.map(([value, option]) => (
          <option key={value} value={value}>
            {option}
          </option>
        ))}
      </SelectComponent>
      <FieldError message={errors[name]} />
    </div>
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = { ...validatePerson(form), ...validateExtra(form) };
    setErrors(newErrors);
    setFailure(null);
    if (Object.keys(newErrors).length > 0) return;

    const person = Object.fromEntries(
      Object.entries(form).map(([name, value]) => [name, typeof value === "string" ? value.trim() : value])
    );
    setIsSaving(true);
    try {
      await save(token, { ...person, phone: person.phone || null, idFinancier: Number(person.idFinancier) });
    } catch (error) {
      console.error(error);
      setIsSaving(false);
      const repeated = REPEATED[error.message];
      if (repeated) setErrors({ [repeated[0]]: repeated[1] });
      else setFailure(failureMessage(error.status));
      return;
    }
    onSaved({ name: `${person.firstName} ${person.lastName}`, email: person.email });
  };

  if (financiers.status === "loading") return <Spinner />;
  if (financiers.status === "error") {
    return (
      <div className='flex flex-col gap-4'>
        <Alert type='error' message='No pudimos cargar las obras sociales, que hacen falta para el alta.' />
        <Button onClick={loadFinanciers}>Reintentar</Button>
        <Button variant='secondary' onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={label}
      className='flex flex-col gap-4 rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm'
    >
      <div className='grid gap-4 sm:grid-cols-2'>
        {input("firstName", "Nombre")}
        {input("lastName", "Apellido")}
        {select("documentType", "Tipo de documento", documentTypes)}
        {input("documentNumber", "Número de documento")}
        {input("email", "Correo electrónico", "email")}
        {input("phone", "Teléfono (opcional)", "tel")}
      </div>
      {select("idFinancier", "Obra social", financiers.list.map(({ id, name }) => [id, name]))}
      {renderExtra?.({ form, errors, change, isSaving, input, select })}
      <p className='text-sm text-gray-600'>La contraseña para entrar se envía a su correo electrónico.</p>
      {Object.values(errors).some(Boolean) && <Alert type='error' message='Revisá los campos marcados.' />}
      {failure && <Alert type='error' message={failure} />}
      <Button type='submit' disabled={isSaving}>
        {isSaving ? "Guardando..." : "Guardar"}
      </Button>
      <Button variant='secondary' onClick={onCancel} disabled={isSaving}>
        Cancelar
      </Button>
    </form>
  );
};

PersonForm.propTypes = {
  label: PropTypes.string.isRequired,
  extra: PropTypes.object,
  validateExtra: PropTypes.func,
  renderExtra: PropTypes.func,
  save: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default PersonForm;
