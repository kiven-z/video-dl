import axios, { type AxiosError } from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60_000,
});

api.interceptors.response.use(undefined, (error: AxiosError<{ detail?: unknown }>) => {
  const detail = error.response?.data?.detail;
  const message = typeof detail === 'string' ? detail : error.message;

  return Promise.reject(new Error(message));
});

export { api };
