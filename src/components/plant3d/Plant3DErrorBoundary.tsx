import { Component, type ReactNode } from 'react';
import type { Plant3DTranslations } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

export type Plant3DErrorBoundaryProps = {
  labels: Plant3DTranslations['error'];
  children: ReactNode;
  onRetry?: () => void;
};

interface Plant3DErrorBoundaryState {
  hasError: boolean;
}

export class Plant3DErrorBoundary extends Component<
  Plant3DErrorBoundaryProps,
  Plant3DErrorBoundaryState
> {
  state: Plant3DErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): Plant3DErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Error is captured in boundary state so the rest of the workbench stays interactive.
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
    this.props.onRetry?.();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      const { labels } = this.props;
      return (
        <section className="view-shell" data-testid="plant3d-error-boundary">
          <div className="panel">
            <div className="alert-banner" role="alert">
              <h2 style={{ margin: '0 0 8px', fontSize: '18px' }}>
                <ChemText text={labels.title} />
              </h2>
              <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)' }}>
                <ChemText text={labels.body} />
              </p>
              <button
                type="button"
                className="btn btn--primary"
                data-testid="plant3d-error-retry"
                onClick={this.handleRetry}
              >
                {labels.retryLabel}
              </button>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
