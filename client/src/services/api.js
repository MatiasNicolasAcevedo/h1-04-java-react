// Base URL of the API: from client/.env in development, exported for a build (see vite.config.js).
// "/" is the same address as the app, as in the images of the Dockerfile.
const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

export const API = `${baseUrl}/v1/api/`;

let notifySessionExpired = () => {};

// DoctorContext registers here what to do when the API rejects a token
export const onSessionExpired = (listener) => {
  notifySessionExpired = listener;
};

// fetch with the session token. A 401 means the token expired or is no longer valid;
// a 403 does not: the session is fine, but that role cannot do it.
export const authFetch = async (token, path, options = {}) => {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...options.headers, 'Authorization': `Bearer ${token}` },
  });
  if (response.status === 401) {
    notifySessionExpired(token);
  }
  return response;
};
