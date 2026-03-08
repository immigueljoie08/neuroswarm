// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Reset body styles
document.body.style.margin  = "0";
document.body.style.padding = "0";
document.body.style.background = "#03040a";
document.body.style.overflow = "hidden auto";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
