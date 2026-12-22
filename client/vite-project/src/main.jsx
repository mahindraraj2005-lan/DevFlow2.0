import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { DevFlowProvider } from "./context/DevFlowContext.jsx";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <DevFlowProvider>
        <App />
      </DevFlowProvider>
    </BrowserRouter>
  </StrictMode>
);
