import { useEffect, useRef, useState } from "react";
import { supportsWebGL } from "../utils/webGL";

// This is the landing page's original scene. Its own camera, arm and
// pointer-tracking events drive the movement.
export default function AuronRobot({ running, onReady }) {
  const canvas = useRef(null);
  const [app, setApp] = useState(null);
  useEffect(() => {
    if (!supportsWebGL()) return;
    const element = canvas.current;
    let disposed = false;
    let instance;
    let observer;
    const stop = () => {
      if (disposed) return;
      disposed = true;
      observer?.disconnect();
      instance?.dispose();
      instance = undefined;
      setApp(null);
      onReady(false);
    };

    async function load() {
      const { Application } = await import("@splinetool/runtime");
      if (disposed) return;
      instance = new Application(element);
      await instance.load("/assets/auron-robot.spline");
      if (disposed) return;
      const size = () => {
        const panel = element.parentElement;
        instance?.setSize(panel.clientWidth, panel.clientHeight);
      };
      size();
      observer = new ResizeObserver(size);
      observer.observe(element.parentElement);
      setApp(instance);
      onReady(true);
    }
    element.addEventListener("webglcontextlost", stop);
    load().catch(stop);
    return () => {
      element.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, [onReady]);
  useEffect(() => {
    if (!app) return;
    if (running) app.play();
    else app.stop();
  }, [app, running]);
  return <canvas ref={canvas} aria-hidden="true" className="auron-robot" style={{ opacity: app ? 1 : 0 }} />;
}
