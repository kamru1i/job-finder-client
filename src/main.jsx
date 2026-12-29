import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SavedJobsProvider } from "./context/SavedJobsContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";
import router from "./Routes/router.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <SavedJobsProvider>
          <RouterProvider router={router} />
        </SavedJobsProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);
