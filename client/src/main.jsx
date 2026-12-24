import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { DoctorProvider } from "./context/DoctorContext.jsx";
import { listenForInstallPrompt } from "./utils/installPrompt.js";
import "./index.css";

listenForInstallPrompt();

ReactDOM.createRoot(document.getElementById("root")).render(
  <DoctorProvider>
    <App />
  </DoctorProvider>
);
