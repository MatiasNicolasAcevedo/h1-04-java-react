import PropTypes from "prop-types";
import { createPatient } from "../../services/adminService";
import PersonForm from "./PersonForm";

const PatientForm = ({ onSaved, onCancel }) => (
  <PersonForm label='Agregar paciente' save={createPatient} onSaved={onSaved} onCancel={onCancel} />
);

PatientForm.propTypes = {
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default PatientForm;
