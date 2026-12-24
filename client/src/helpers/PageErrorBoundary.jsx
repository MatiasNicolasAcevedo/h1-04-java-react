import { Component } from "react";
import PropTypes from "prop-types";
import Button from "./atoms/Button";

// Without it, a page that fails to download (no connection, or a newer version was published) leaves the screen blank
class PageErrorBoundary extends Component {
  state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  render() {
    if (!this.state.hasFailed) return this.props.children;
    return (
      <main role='alert' className='mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center'>
        <h1 className='text-2xl font-semibold text-gray-800'>No pudimos abrir esta página</h1>
        <p className='mb-8 mt-2 text-gray-600'>Revisá tu conexión a internet y volvé a intentar.</p>
        <Button onClick={() => window.location.reload()}>Volver a intentar</Button>
      </main>
    );
  }
}

PageErrorBoundary.propTypes = {
  children: PropTypes.node,
};

export default PageErrorBoundary;
