import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "../features/auth";
import { ThemeProvider } from "../shared/context/ThemeContext";
import "../shared/styles/index.css";

window.onerror = function (message, source, lineno, colno) {
  if (
    typeof message === "string" &&
    (message.includes("ChunkLoadError") ||
      message.includes("Failed to fetch dynamically imported module"))
  ) {
    window.location.reload(true);
  } else {
    alert("App Error: " + message);
    // Guardar error en Firestore asíncronamente
    import("../shared/config/firebase")
      .then(({ db }) => {
        import("firebase/firestore").then(
          ({ collection, addDoc, serverTimestamp }) => {
            addDoc(collection(db, "error_logs"), {
              message: message.toString(),
              source: source || "unknown",
              lineno: lineno || 0,
              colno: colno || 0,
              userAgent: navigator.userAgent,
              url: window.location.href,
              timestamp: serverTimestamp(),
            }).catch((err) => console.error("Error saving log:", err));
          },
        );
      })
      .catch((err) => console.error("Error loading firebase for logs:", err));
  }
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      {/* El ThemeProvider debe estar dentro o fuera del Auth, no importa, pero debe envolver la App */}
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AuthProvider>
  </React.StrictMode>,
);
