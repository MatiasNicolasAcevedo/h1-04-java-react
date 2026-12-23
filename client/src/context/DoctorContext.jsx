/* eslint-disable react/prop-types */
import { createContext, useState, useEffect, useCallback } from "react";
import { onSessionExpired } from "../services/api";
import { fetchDoctors, getDoctorById } from "../services/doctorServices";
import { getPatientById } from "../services/patientServices";

const DoctorContext = createContext();

// Read before the first render, so a reload does not look like "no session"
const readStoredAuthData = () => {
  try {
    return JSON.parse(localStorage.getItem("authData"));
  } catch {
    return null;
  }
};

export const DoctorProvider = ({ children }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notes, setNotes] = useState("");
  const [consultationPatient, setConsultationPatient] = useState(null);
  const [authData, setAuthData] = useState(readStoredAuthData);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  // Which visit to the consultation page recognizedText was written in
  const [draftKey, setDraftKey] = useState(null);
  // Here and not in the page that saves, which can be left before the API answers
  const [savingNotes, setSavingNotes] = useState(false);

  const login = (data) => {
    setSessionExpired(false);
    setAuthData(data);
    localStorage.setItem("authData", JSON.stringify(data));
  };

  const logout = () => {
    setAuthData(null);
    // The next person to log in must not see the last consultation
    setNotes("");
    setRecognizedText("");
    setDraftKey(null);
    setConsultationPatient(null);
    localStorage.removeItem("authData");
  };

  useEffect(() => {
    onSessionExpired((token) => {
      // A late answer to the previous session must not close the current one
      if (token === authData?.token) {
        setSessionExpired(true);
        logout();
      }
    });
    return () => onSessionExpired(() => {});
  }, [authData]);

  useEffect(() => {
    if (authData) {
      const getDoctors = async () => {
        setLoading(true);
        try {
          const data = await fetchDoctors(authData.token);
          setDoctors(data);
          setError(null);
        } catch (error) {
          setError(error.message);
        } finally {
          setLoading(false);
        }
      };

      getDoctors();
    }
  }, [authData]);

  // Stable between renders, so effects that depend on them only re-run when authData changes
  const fetchPatientById = useCallback(async (id) => {
    if (!authData) {
      throw new Error("No authentication data available");
    }
    return getPatientById(authData.token, id);
  }, [authData]);

  const fetchDoctorById = useCallback(async (id) => {
    if (!authData) {
      throw new Error("No authentication data available");
    }
    return getDoctorById(authData.token, id);
  }, [authData]);

  return (
    <DoctorContext.Provider
      value={{
        doctors,
        loading,
        error,
        authData,
        sessionExpired,
        login,
        logout,
        notes,
        setNotes,
        consultationPatient,
        setConsultationPatient,
        setRecognizedText,
        recognizedText,
        draftKey,
        setDraftKey,
        savingNotes,
        setSavingNotes,
        fetchPatientById,
        fetchDoctorById,
      }}
    >
      {children}
    </DoctorContext.Provider>
  );
};

export default DoctorContext;
