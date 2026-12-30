import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MDV ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#141210] text-[#F4EFE7] flex items-center justify-center px-6">
          <div className="max-w-md text-center space-y-5">
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#C9A77C]">
              MDV Scents And Footwears
            </p>
            <h1 className="font-serif text-3xl font-normal">
              Something interrupted your session.
            </h1>
            <p className="text-[14px] leading-[1.6] text-[#B7AFA2]">
              Please reload the page to continue browsing. If the issue persists, try
              signing out and back in.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-7 py-3 border border-[#F4EFE7]/40 text-[12px] tracking-[0.14em] uppercase hover:bg-[#F4EFE7] hover:text-[#141210] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
