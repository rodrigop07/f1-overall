import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado ao renderizar esta seção.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('F1 Overall ErrorBoundary:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-[#E11D2E]/35 bg-[#121317] p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2.5 text-[#F4F3EF]">
            <AlertTriangle className="h-5 w-5 text-[#E11D2E]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Falha ao renderizar esta tela
            </h2>
          </div>
          <p className="max-w-[62ch] text-sm text-[#A1A3AD]">{this.state.message}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleReset}
              className="focus-ring inline-flex items-center gap-2 rounded-lg bg-[#E11D2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c81827] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
            <Link
              to="/"
              onClick={this.handleReset}
              className="focus-ring inline-flex items-center rounded-lg border border-white/[0.12] bg-[#191B21] px-4 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:bg-white/[0.08]"
            >
              Voltar ao Grid
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
