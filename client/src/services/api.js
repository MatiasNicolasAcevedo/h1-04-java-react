// Base URL of the API. VITE_API_URL comes from client/.env (local) or client/.env.production (build).
const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const API = `${baseUrl}/v1/api/`;
