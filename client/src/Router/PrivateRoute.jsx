/* eslint-disable react/prop-types */
import { useContext } from "react";
import { Navigate } from "react-router-dom";
import DoctorContext from "../context/DoctorContext";

const PrivateRoute = ({ children, role }) => {
  const { authData } = useContext(DoctorContext);

  // Sin sesión o con otro rol, redirige a '/'
  if (authData?.role !== role) {
    return <Navigate to='/' />;
  }

  // Si todo está bien, muestra los hijos
  return children;
};

export default PrivateRoute;
