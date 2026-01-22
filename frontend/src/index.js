import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";

// Suppress ResizeObserver loop error (known React Flow issue)
const originalConsoleError = window.console.error;
window.console.error = (...args) => {
    if (args[0]?.includes?.('ResizeObserver loop')) return;
    originalConsoleError.apply(console, args);
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
