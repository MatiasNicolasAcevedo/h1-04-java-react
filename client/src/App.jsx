import { Suspense } from "react";
import Router from "./Router/Routers.jsx";
import PageErrorBoundary from "./helpers/PageErrorBoundary.jsx";
import Spinner from "./helpers/atoms/Spinner.jsx";
import "./App.css";

function App() {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<Spinner />}>
        <Router />
      </Suspense>
    </PageErrorBoundary>
  );
}

export default App;
