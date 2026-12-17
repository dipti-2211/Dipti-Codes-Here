// Probe once, only when the skills keyboard approaches the viewport.
let supported;

export function supportsWebGL() {
  if (supported === undefined) {
    const canvas = document.createElement("canvas");
    const options = { powerPreference: "low-power" };
    const context = canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
    supported = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}
