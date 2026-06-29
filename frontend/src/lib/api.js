import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: `${baseURL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

let tokenProvider = async () => null;

/** Registers a function that returns the current auth token (Firebase ID token
 * or a mock dev token). Called by AuthContext. */
export function setTokenProvider(fn) {
  tokenProvider = fn;
}

api.interceptors.request.use(async (config) => {
  const token = await tokenProvider();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
