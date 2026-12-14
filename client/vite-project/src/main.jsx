import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import App from "./App.jsx";

import './index.css'

axios.interceptors.request.use((config) => {
  const saved = JSON.parse(localStorage.getItem("user") || "null");
  if (saved?.email) {
    config.headers["x-user-email"] = saved.email.trim().toLowerCase();
  }
  return config;
});


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <App />
    </BrowserRouter>
  </StrictMode>,
);
