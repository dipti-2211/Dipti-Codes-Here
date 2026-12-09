// Reuse the hero's capability result when the lower sections enter view.
let supported;

export function getSceneContext(canvas, options) {
  const context = canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
  supported = Boolean(context);
  return context;
}

export function supportsWebGL() {
  if (supported === undefined) {
    // The reduced-motion cover uses a poster and has no context to share.
    const context = getSceneContext(document.createElement("canvas"), { powerPreference: "low-power" });
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}
