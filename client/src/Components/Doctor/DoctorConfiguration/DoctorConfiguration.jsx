import { useCallback, useContext } from "react";
import image from "../../../Assets/Imgs/userProfileIMG.png";
import DoctorContext from "../../../context/DoctorContext";
import AccountSettings from "../../Settings/AccountSettings";

const DoctorConfiguration = () => {
  const { fetchDoctorById } = useContext(DoctorContext);
  const load = useCallback(async (id) => (await fetchDoctorById(id)).doctor.user, [fetchDoctorById]);

  return <AccountSettings load={load} image={image} />;
};

export default DoctorConfiguration;
