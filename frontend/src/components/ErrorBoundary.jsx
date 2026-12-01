import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF8F3] flex flex-col items-center justify-center px-6 text-center font-sans">
          <h1 style={{ fontFamily: "'Bacasime Antique', serif", fontSize: '26px', color: '#111' }} className="mb-3">
            Something went wrong
          </h1>
          <p className="text-sm text-gray-600 mb-6 max-w-md">
            We encountered a temporary issue loading this page. Please refresh or return to the shop.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#AB6281] text-white text-xs font-semibold uppercase tracking-wider rounded"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = '/shop';
              }}
              className="px-5 py-2.5 border border-[#AB6281] text-[#AB6281] text-xs font-semibold uppercase tracking-wider rounded bg-white"
            >
              Go to Shop
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
