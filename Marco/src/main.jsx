// src/main.jsx  (or src/index.jsx) — replace existing file with this
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// find root element
const rootElement = document.getElementById("root");

if (!rootElement) {
  // helpful error so you don't get a blank screen with no clue
  throw new Error(
    'Root element not found. Make sure your public/index.html (or src/index.html) contains: <div id="root"></div>'
  );
}

// create root and render
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
