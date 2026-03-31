import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/authContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  // Note: StrictMode disabled due to React DevTools HMR compatibility issues
  <AuthProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </AuthProvider>
);

