import axios from 'axios';

const getBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (!envUrl) return '/api';
  const trimmed = envUrl.trim().replace(/\/$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

export const apiClient = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true, // enable sending cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;
