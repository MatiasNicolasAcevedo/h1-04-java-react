import { API } from './api';

export const login = async (email, password) => {
  const response = await fetch(`${API}auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = new Error("Error en la autenticación");
    error.status = response.status;
    throw error;
  }

  return response.json();
};
