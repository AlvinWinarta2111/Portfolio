import { Component, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="fallback">
        <h1>Something broke.</h1>
        <p>Reload the page, or write to <a href="mailto:alvinwinarta251@gmail.com">alvinwinarta251@gmail.com</a>.</p>
        <button className="button button--accent" onClick={() => location.reload()}>Reload the page</button>
      </div>
    );
  }
}
