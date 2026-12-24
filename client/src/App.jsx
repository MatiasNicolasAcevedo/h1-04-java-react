import { Suspense } from "react";
import Router from "./Router/Routers.jsx";
import Spinner from "./helpers/atoms/Spinner.jsx";
import "./App.css";

function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Router />
    </Suspense>
  );
}

export default App;
