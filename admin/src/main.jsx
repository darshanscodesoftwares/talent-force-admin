import ReactDOM from "react-dom/client";
import App from "./App";
import AdminSessionProvider from "./auth/AdminSessionProvider";
import ScreenshotProtection from "./security/ScreenshotProtection";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <AdminSessionProvider>
    <>
      <ScreenshotProtection />
      <App />
    </>
  </AdminSessionProvider>
);
