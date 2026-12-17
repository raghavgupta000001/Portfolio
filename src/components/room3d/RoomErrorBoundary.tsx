import { Component, type ErrorInfo, type ReactNode } from 'react';

interface RoomErrorBoundaryProps {
  onFallbackToFlat: () => void;
  children: ReactNode;
}

interface RoomErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches WebGL / Three.js initialization failures and triggers a clean Flat View fallback.
 */
export class RoomErrorBoundary extends Component<
  RoomErrorBoundaryProps,
  RoomErrorBoundaryState
> {
  state: RoomErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RoomErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onFallbackToFlat();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

