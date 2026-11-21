import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center max-w-md mx-auto my-8 space-y-3">
          <AlertTriangle className="w-8 h-8 text-[#c8102e] mx-auto" />
          <h3 className="text-sm font-bold text-neutral-900">
            {this.props.fallbackTitle || 'কিছু ভুল হয়েছে / An error occurred'}
          </h3>
          <p className="text-xs text-neutral-600">
            {this.state.error?.message || 'অনুগ্রহ করে পুনরায় চেষ্টা করুন।'}
          </p>
          <button
            onClick={this.handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#c8102e] hover:bg-[#a50d24] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>পুনরায় লোড করুন (Reload)</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
