import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ maxWidth: 480, margin: "4rem auto", padding: "0 1rem", textAlign: "center" }}>
        <h1>Something went wrong</h1>
        <p>Please reload the page and try again. If you had unsaved changes, you may need to enter them again.</p>
        <a href="/">Go to home</a>
      </div>
    );
  }
}