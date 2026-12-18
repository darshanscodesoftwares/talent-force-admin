import ReactDOM from "react-dom/client";
import App from "./App";
import AdminSessionProvider from "./auth/AdminSessionProvider";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <AdminSessionProvider>
    <App />
  </AdminSessionProvider>
);
