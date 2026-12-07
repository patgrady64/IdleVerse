import { Component } from 'react';

// The caller keys this boundary by route, so navigation resets a failed page.
// Only the page subtree is protected; the shared shell remains mounted.
export default class VerseErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  retry = () => {
    this.setState({ failed: false }, () => {
      if (!this.state.failed) this.props.onRecovered?.();
    });
  };

  render() {
    if (this.state.failed) return this.props.renderFallback(this.retry);
    return this.props.children;
  }
}
