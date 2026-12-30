import React from 'react';
import { RefreshCw } from 'lucide-react';
import { UI_TEXT } from '../data/i18n';
import type { AppLanguage } from '../types';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; lang?: AppLanguage },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Sakinah recovered from an error:', error);
  }

  handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render(): React.ReactNode {
    const t = UI_TEXT[this.props.lang || 'en'];
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <div className="max-w-md w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <h1 className="font-display text-3xl font-semibold mb-3">{t.errorTitle}</h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
              {t.errorBody}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              {t.reloadApp}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
