import { useCallback, useContext } from "react";
import { getImageById } from "../../../Assets/images";
import DoctorContext from "../../../context/DoctorContext";
import AccountSettings from "../../Settings/AccountSettings";

const ProfileConfiguration = () => {
  const { authData, fetchPatientById } = useContext(DoctorContext);
  const load = useCallback(async (id) => (await fetchPatientById(id)).patient.user, [fetchPatientById]);

  // The same photo the doctor sees
  return <AccountSettings load={load} image={getImageById(authData?.id)} />;
};

export default ProfileConfiguration;
