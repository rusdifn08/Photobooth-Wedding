import { ArrowCounterClockwise } from '@phosphor-icons/react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { i18n } from '#shared/copy/index.ts';
import { logTelemetry } from '#shared/lib/index.ts';

interface Props {
  children: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
}

export class KioskErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    void logTelemetry('ERROR', 'FSM', error.message, { componentStack: info.componentStack });
  }

  private readonly handleRecover = (): void => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="ground-cotton-rag relative flex min-h-screen items-center justify-center p-8 text-center">
        <div className="paper-grain-overlay absolute inset-0" aria-hidden="true" />
        <div className="atelier-card relative z-10 max-w-lg rounded-[14px] px-8 py-12">
          <p className="font-sans text-xs font-semibold tracking-[0.18em] text-brass uppercase">
            Rusdi &amp; Risa
          </p>
          <h1 className="mt-4 font-display text-3xl font-medium text-ink">
            {i18n.t('errors.boundaryTitle')}
          </h1>
          <p className="mt-3 font-sans text-base leading-relaxed text-ink-secondary">
            {i18n.t('errors.boundarySubtitle')}
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            className="mt-8 inline-flex min-h-16 cursor-pointer items-center justify-center gap-3 rounded-[8px] bg-brass px-8 font-sans text-lg font-semibold text-on-brass transition-transform active:scale-[0.975]"
          >
            <ArrowCounterClockwise size={20} weight="regular" />
            <span>{i18n.t('errors.boundaryCta')}</span>
          </button>
        </div>
      </div>
    );
  }
}
