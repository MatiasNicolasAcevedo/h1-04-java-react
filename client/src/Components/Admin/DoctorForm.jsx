import PropTypes from "prop-types";
import FieldError from "../../helpers/atoms/FieldError";
import { LABEL_STYLE } from "../../helpers/atoms/fieldStyle";
import { createDoctor } from "../../services/adminService";
import { specialties } from "../../utils/hourMapping";
import PersonForm from "./PersonForm";

const WORKDAYS = [
  ["MONDAY", "Lunes"],
  ["TUESDAY", "Martes"],
  ["WEDNESDAY", "Miércoles"],
  ["THURSDAY", "Jueves"],
  ["FRIDAY", "Viernes"],
  ["SATURDAY", "Sábado"],
  ["SUNDAY", "Domingo"],
];

const EXTRA = { specialty: "", licenceNumber: "", workdays: [] };

const validate = ({ specialty, licenceNumber, workdays }) => ({
  ...(!specialty && { specialty: "Elegí la especialidad." }),
  ...(!/^[a-zA-Z0-9]{5,8}$/.test(licenceNumber.trim()) && { licenceNumber: "Escribí entre 5 y 8 letras o números, sin espacios." }),
  ...(workdays.length === 0 && { workdays: "Elegí al menos un día." }),
});

const save = (token, { specialty, ...doctor }) => createDoctor(token, { ...doctor, specialties: [specialty] });

const DoctorForm = ({ onSaved, onCancel }) => {
  const renderExtra = ({ form, errors, change, isSaving, input, select }) => (
    <>
      <div className='grid gap-4 sm:grid-cols-2'>
        {select("specialty", "Especialidad", specialties)}
        {input("licenceNumber", "Matrícula")}
      </div>
      <fieldset disabled={isSaving}>
        <legend className={LABEL_STYLE}>Días de atención</legend>
        <div className='flex flex-wrap gap-2'>
          {WORKDAYS.map(([day, name]) => (
            <label
              key={day}
              className='flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-gray-300 px-3 text-gray-800 has-[:checked]:border-brand has-[:checked]:bg-brand-soft'
            >
              <input
                type='checkbox'
                checked={form.workdays.includes(day)}
                onChange={({ target }) =>
                  change("workdays", target.checked ? [...form.workdays, day] : form.workdays.filter((other) => other !== day))
                }
                className='h-4 w-4 accent-brand'
              />
              {name}
            </label>
          ))}
        </div>
        <FieldError message={errors.workdays} />
      </fieldset>
    </>
  );

  return (
    <PersonForm
      label='Agregar médico'
      extra={EXTRA}
      validateExtra={validate}
      renderExtra={renderExtra}
      save={save}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
};

DoctorForm.propTypes = {
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default DoctorForm;
