import useMediaQuery from "../../utils/useMediaQuery";

export default function useParallax({ enabled, velocity, strength = 0.015, maxOffset = 6 }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const offset = value => enabled && !reduced
    ? Math.max(-maxOffset, Math.min(maxOffset, value * strength * 100))
    : 0;
  return {
    style: {
      transform: enabled && !reduced
        ? `translate3d(${offset(velocity.x)}px, ${offset(velocity.y)}px, 0) scale(1.045)`
        : "none",
      transition: reduced ? "none" : "transform 0.18s ease-out",
    },
  };
}
