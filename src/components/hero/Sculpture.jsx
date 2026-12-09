import React, { useEffect, useRef } from "react";
import { getSceneContext } from "../../utils/webGL";

export default function Sculpture({ progress, reduced }) {
  const frame = useRef(null);
  useEffect(() => {
    if (reduced) return;
    const layer = frame.current;
    const canvas = layer.querySelector("canvas");
    const pointer = { x: 0, y: 0 };
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let scene, raf, last, seconds = 0;
    let disposed = false, visible = false, lost = false;
    function stop() {
      cancelAnimationFrame(raf);
      raf = last = undefined;
    }
    function draw(now) {
      raf = undefined;
      const dt = last === undefined ? 0 : Math.min((now-last)/1000,.08);
      last = now;
      seconds += dt;
      scene.render(progress.current.value, seconds, pointer, dt);
      layer.dataset.live = "";
      schedule();
    }
    function schedule() {
      if (!visible || document.hidden || lost || progress.current.value >= .50) { stop(); return; }
      if (!disposed && scene && raf === undefined) raf = requestAnimationFrame(draw);
    }
    function resize() {
      if (!scene || !canvas.clientWidth || !canvas.clientHeight) return;
      scene.resize(canvas.clientWidth, canvas.clientHeight);
      schedule();
    }
    function move(event) {
      if (fine.matches && event.pointerType !== "touch") {
        pointer.x = event.clientX/innerWidth*2-1;
        pointer.y = event.clientY/innerHeight*2-1;
      }
    }
    function reset() { pointer.x = pointer.y = 0; }
    function onLoss(event) {
      event.preventDefault();
      lost = true;
      delete layer.dataset.live;
      stop();
    }
    function onRestore() { lost = false; resize(); }
    progress.current.invalidate = schedule;
    const bounds = new ResizeObserver(resize);
    bounds.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
    visibility.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLoss);
    canvas.addEventListener("webglcontextrestored", onRestore);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("pointermove", move, { passive:true });
    document.documentElement.addEventListener("pointerleave", reset);

    async function initialize() {
      const { createSculpture } = await import("./createSculpture");
      if (disposed) return;
      const context = getSceneContext(canvas, { alpha:true, antialias:true, powerPreference:"low-power" });
      if (!context) return;
      scene = createSculpture(canvas, context, matchMedia("(max-width: 700px)").matches);
      resize();
    }
    initialize().catch(error => { if (!disposed) console.warn("Sculpture preview active.",error); });
    return () => {
      disposed = true;
      stop();
      progress.current.invalidate = null;
      bounds.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange",schedule);
      window.removeEventListener("pointermove",move);
      document.documentElement.removeEventListener("pointerleave",reset);
      canvas.removeEventListener("webglcontextlost",onLoss);
      canvas.removeEventListener("webglcontextrestored",onRestore);
      delete layer.dataset.live;
      scene?.dispose();
    };
  }, [progress, reduced]);

  return <div className="sculpture-frame" ref={frame} aria-hidden="true">
    <div className="sculpture-shadow" />
    <img className="sculpture-poster" src="/assets/hero/silver-folds.webp" alt="" width="1104" height="1074" />
    <canvas />
  </div>;
}
