import axios from "axios";

export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  try {
    const saved = JSON.parse(localStorage.getItem("user") || "null");
    if (saved?.email) {
      config.headers["x-user-email"] = saved.email.trim().toLowerCase();
    }
  } catch {
    // Ignore malformed local storage user
  }
  return config;
});

export function extractErrorMessage(err, fallback = "Request failed") {
  if (!err) return fallback;
  return err.response?.data?.message || err.response?.data?.error || err.message || fallback;
}
