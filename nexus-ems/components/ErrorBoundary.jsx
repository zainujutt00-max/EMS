import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
    // Also log to console for dev visibility
    console.error('Uncaught error in React tree:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-white text-red-700">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <pre className="text-sm whitespace-pre-wrap bg-red-50 p-4 rounded border border-red-100 text-red-800">
              {this.state.error && (this.state.error.stack || String(this.state.error))}
            </pre>
            <div className="mt-4 text-sm text-slate-500">Check the browser console for more details.</div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
