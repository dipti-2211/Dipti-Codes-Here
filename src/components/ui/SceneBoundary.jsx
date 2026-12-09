import { supportsWebGL } from "../../utils/webGL";
import React from "react";

export default class SceneBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed || !supportsWebGL() ? this.props.fallback : this.props.children;
  }
}
