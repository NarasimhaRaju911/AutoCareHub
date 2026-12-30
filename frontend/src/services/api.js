import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the auth token to every request if the user is logged in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to extract a clear, beginner-friendly error message from DRF responses
export function getApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error.response) {
    return "Cannot connect to the server. Make sure the Django backend is running.";
  }
  const data = error.response.data;
  if (typeof data === "string") return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  if (typeof data === "object") {
    const firstKey = Object.keys(data)[0];
    if (firstKey) {
      const value = data[firstKey];
      const msg = Array.isArray(value) ? value[0] : String(value);
      return `${firstKey.replaceAll("_", " ")}: ${msg}`;
    }
  }
  return fallback;
}

export default api;
