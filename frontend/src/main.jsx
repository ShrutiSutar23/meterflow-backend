import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App"; // Ab wapas App load karte hain

// Browser console mein check karne ke liye
console.log("React is trying to render now...");

const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error("Fatal Error: Root element not found in index.html!");
} else {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}