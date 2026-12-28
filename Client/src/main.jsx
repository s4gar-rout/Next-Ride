import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { Toaster } from "react-hot-toast";

import App from "./App";
import SmoothScrollManager from "./components/SmoothScrollManager";
import { AuthProvider } from "./context/AuthContext";
import "lenis/dist/lenis.css";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <SmoothScrollManager />
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <App />
          <Toaster
            position="top-right"
            gutter={12}
            containerStyle={{ top: 20, right: 20 }}
            toastOptions={{
              style: {
                fontFamily: '"Satoshi", sans-serif',
              },
            }}
          />
        </MotionConfig>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
