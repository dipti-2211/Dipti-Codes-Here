import { supportsWebGL } from "../../utils/webGL";
import { Component } from "react";

export default class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed || !supportsWebGL() ? this.props.fallback : this.props.children;
  }
}
