import React from "react";
import { logger } from "./utils/logger";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logger.capture("React Crash", error);
    logger.error("Component Stack:", info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, color: "red" }}>
          Something went wrong. Check logs.
        </div>
      );
    }

    return this.props.children;
  }
}