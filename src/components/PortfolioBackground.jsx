import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import SceneBoundary from "./ui/SceneBoundary";
import useMediaQuery from "../utils/useMediaQuery";

const Stars = lazy(() => import("./canvas/Stars"));

// Keep the below-fold star renderer asleep while the hero has the screen.
export default function PortfolioBackground({ children }) {
  const region = useRef(null);
  const [visible, setVisible] = useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(region.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={region}>
    {visible && !reduced && <SceneBoundary fallback={null}><Suspense fallback={null}><Stars /></Suspense></SceneBoundary>}
    {children}
  </div>;
}
