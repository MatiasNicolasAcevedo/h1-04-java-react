import { useCallback, useContext } from "react";
import { getImageById } from "../../Assets/images";
import DoctorContext from "../../context/DoctorContext";
import { getUserById } from "../../services/adminService";
import AccountSettings from "../Settings/AccountSettings";

const AdminSettings = () => {
  const { authData } = useContext(DoctorContext);
  const token = authData?.token;
  const load = useCallback((id) => getUserById(token, id), [token]);

  return <AccountSettings load={load} image={getImageById()} />;
};

export default AdminSettings;
