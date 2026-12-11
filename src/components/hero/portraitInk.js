// Paint in photo coordinates so the stroke follows the same crop in CSS and WebGL.
export function attachPortraitInk(stage, canvas, pick, invalidate) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const { width, height } = canvas;
  const photo = new Image();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lifetime = 420;
  const trail = [];
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 128;
  const brush = stamp.getContext("2d");
  const glow = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(0.32, "#ffffffe0");
  glow.addColorStop(0.72, "#ffffff50");
  glow.addColorStop(1, "transparent");
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 128, 128);

  const illuminated = document.createElement("canvas");
  illuminated.width = width;
  illuminated.height = height;
  let alpha, tip, pending, frame = 0, active = true;

  function clear() {
    pending = null;
    if (!tip && !trail.length && !frame) return;
    tip = null;
    trail.length = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    ctx.clearRect(0, 0, width, height);
    invalidate(false);
  }
  function dab(point, scale, opacity) {
    const r = point.radius * scale;
    ctx.globalAlpha = opacity;
    ctx.drawImage(stamp, point.x - r, point.y - r, r * 2, r * 2);
  }
  function paint(now) {
    frame = 0;
    ctx.clearRect(0, 0, width, height);
    while (trail.length && now - trail[0].time >= lifetime) trail.shift();
    for (const point of trail) {
      const fade = Math.min(1, 1 - (now - point.time) / lifetime);
      dab(point, 0.35 + 0.65 * fade, fade * fade);
    }
    if (tip) dab(tip, 1, 1);
    ctx.globalAlpha = 1;
    if (tip || trail.length) {
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(illuminated, 0, 0);
      ctx.globalCompositeOperation = "source-over";
    }
    invalidate(Boolean(tip || trail.length));
    if (trail.length) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function lift() {
    pending = null;
    if (!tip) return;
    if (!reduced.matches) trail.push({ ...tip, time: performance.now() });
    tip = null;
    schedule();
  }
  function reveal(clientX, clientY, continuous) {
    if (!alpha) {
      pending = [clientX, clientY, continuous];
      return;
    }
    const hit = pick(clientX, clientY);
    if (!hit || hit.u < 0 || hit.v < 0 || hit.u >= 1 || hit.v >= 1) return lift();
    const x = hit.u * width, y = hit.v * height;
    if (alpha[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 96) return lift();

    const pixels = height / hit.screenHeight;
    const radius = Math.max(pixels, Math.min(height * 0.18, 78 * pixels) - 0.5 * pixels);
    if (tip && continuous && !reduced.matches) {
      const dx = x - tip.x, dy = y - tip.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) return;
      const steps = Math.max(1, Math.ceil(distance / (radius * 0.32)));
      const time = performance.now();
      for (let i = 0; i < steps; i++) {
        trail.push({ x: tip.x + dx * i / steps, y: tip.y + dy * i / steps, radius, time });
      }
      if (trail.length > 160) trail.splice(0, trail.length - 160);
    }
    tip = { x, y, radius };
    schedule();
  }
  function interact(event) {
    if (!event.isPrimary) return;
    if (event.target.closest("a, button, .opening-feature, .overview-copy")) return lift();
    reveal(event.clientX, event.clientY, event.type === "pointermove");
  }
  function leave(event) {
    if (event.pointerType !== "touch") lift();
  }
  function outside(event) {
    if (!stage.contains(event.target)) clear();
  }
  photo.src = "/assets/hero/portrait-480.webp";
  photo.decode().then(() => {
    if (!active) return;
    const light = illuminated.getContext("2d");
    light.filter = "brightness(1.16)";
    light.drawImage(photo, 0, 0, width, height);
    alpha = light.getImageData(0, 0, width, height).data;
    if (pending) reveal(...pending);
    pending = null;
  }).catch(() => { /* The silver portrait is available independently. */ });

  stage.addEventListener("pointermove", interact);
  stage.addEventListener("pointerdown", interact);
  stage.addEventListener("pointerleave", leave);
  stage.addEventListener("pointercancel", clear);
  document.addEventListener("pointerdown", outside);
  reduced.addEventListener("change", clear);
  window.addEventListener("scroll", clear, { passive: true });
  window.addEventListener("blur", clear);
  return () => {
    active = false;
    stage.removeEventListener("pointermove", interact);
    stage.removeEventListener("pointerdown", interact);
    stage.removeEventListener("pointerleave", leave);
    stage.removeEventListener("pointercancel", clear);
    document.removeEventListener("pointerdown", outside);
    reduced.removeEventListener("change", clear);
    window.removeEventListener("scroll", clear);
    window.removeEventListener("blur", clear);
    clear();
  };
}
