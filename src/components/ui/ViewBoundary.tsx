import { Component, type ReactNode } from 'react';
import { AlertTriangle, LogOut, RotateCcw } from 'lucide-react';
import { ModalShell } from './ModalShell';

interface ViewBoundaryProps {
  sectionName: string;
  onRetry?: () => void;
  children: ReactNode;
}

interface ViewBoundaryState {
  hasError: boolean;
}

export class ViewBoundary extends Component<ViewBoundaryProps, ViewBoundaryState> {
  state: ViewBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ViewBoundaryState {
    return { hasError: true };
  }

  handleRetry = (): void => {
    this.props.onRetry?.();
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section className="mako-plate mako-hud-rule p-6 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <AlertTriangle
              className="h-8 w-8 text-[var(--accent-crimson-strong)]"
              aria-hidden="true"
            />
            <h2 className="font-hud text-2xl font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Unable to display {this.props.sectionName}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Something interrupted loading this HUD section. Your checklist progress and tactical
              notes remain safely saved.
            </p>
            <button
              type="button"
              onClick={this.handleRetry}
              className="mako-btn-primary mako-touch mt-1 inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

interface ModalErrorBoundaryProps {
  title: string;
  onClose: () => void;
  onRetry?: () => void;
  closeDisabled?: boolean;
  onEmergencySignOut?: () => void;
  children: ReactNode;
}

interface ModalErrorBoundaryState {
  hasError: boolean;
}

export class ModalErrorBoundary extends Component<
  ModalErrorBoundaryProps,
  ModalErrorBoundaryState
> {
  state: ModalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModalErrorBoundaryState {
    return { hasError: true };
  }

  handleRetry = (): void => {
    this.props.onRetry?.();
    this.setState({ hasError: false });
  };

  handleErrorClose = (): void => {
    this.props.onRetry?.();
    this.props.onClose();
  };

  handleEmergencySignOut = (): void => {
    this.props.onRetry?.();
    this.props.onEmergencySignOut?.();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <ModalShell
          open={true}
          onClose={this.handleErrorClose}
          closeDisabled={this.props.closeDisabled}
          title={this.props.title}
          subtitle="This window could not finish loading."
          maxWidthClass="max-w-md"
        >
          <div className="space-y-4">
            <div role="alert" className="mako-callout-crimson flex items-start gap-2.5 p-3 text-sm">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
                aria-hidden="true"
              />
              <p className="text-[var(--text-primary)]">
                We could not load this dialog right now. Check your connection and try again, or
                close to return to your tactical guide.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="mako-btn-primary mako-touch inline-flex items-center gap-2 px-4 py-2 text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
              {!this.props.closeDisabled && (
                <button
                  type="button"
                  onClick={this.handleErrorClose}
                  className="mako-btn-ghost mako-touch px-4 py-2 text-sm font-medium"
                >
                  Close
                </button>
              )}
              {this.props.closeDisabled && this.props.onEmergencySignOut && (
                <button
                  type="button"
                  onClick={this.handleEmergencySignOut}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out Instead</span>
                </button>
              )}
            </div>
          </div>
        </ModalShell>
      );
    }

    return this.props.children;
  }
}
