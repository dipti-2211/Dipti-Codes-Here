// A single reveal in photo coordinates. Its center follows the current mouse
// position, or stays at a tap until another interaction dismisses it.
export function attachPortraitInk(stage, canvas, pick, invalidate) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const { width, height } = canvas;
  const photo = new Image();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let alpha,
    spot,
    pending,
    frame = 0,
    active = true;

  function clear() {
    pending = null;
    if (!spot) return;
    spot = null;
    cancelAnimationFrame(frame);
    frame = 0;
    ctx.clearRect(0, 0, width, height);
    invalidate(false);
  }

  function paint(now) {
    frame = 0;
    if (!spot) return;
    const t = reduced.matches
      ? 1
      : Math.max(0, Math.min(1, (now - spot.start) / 180));
    const radius = spot.radius * (1 - 0.48 * (1 - t) ** 3);
    ctx.clearRect(0, 0, width, height);
    const mask = ctx.createRadialGradient(
      spot.x,
      spot.y,
      0,
      spot.x,
      spot.y,
      radius,
    );
    mask.addColorStop(0, "#fff");
    mask.addColorStop(0.55, "#fff");
    mask.addColorStop(1, "transparent");
    ctx.fillStyle = mask;
    ctx.fillRect(spot.x - radius, spot.y - radius, 2 * radius, 2 * radius);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(photo, 0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    invalidate(true);
    if (t < 1) frame = requestAnimationFrame(paint);
  }

  function reveal(clientX, clientY) {
    if (!alpha) {
      pending = [clientX, clientY];
      return;
    }
    const hit = pick(clientX, clientY);
    if (!hit || hit.u < 0 || hit.v < 0 || hit.u >= 1 || hit.v >= 1)
      return clear();
    const x = hit.u * width,
      y = hit.v * height;
    if (alpha[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 96)
      return clear();
    spot = {
      x,
      y,
      radius: Math.min(height * 0.18, (78 * height) / hit.screenHeight),
      start: spot?.start ?? performance.now(),
    };
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function interact(event) {
    if (
      !event.isPrimary ||
      (event.type === "pointermove" && event.pointerType === "touch")
    )
      return;
    if (event.target.closest("a, button, .overview-copy")) return clear();
    reveal(event.clientX, event.clientY);
  }
  function leave(event) {
    if (event.pointerType !== "touch") clear();
  }
  function outside(event) {
    if (!stage.contains(event.target)) clear();
  }
  photo.src = "/assets/hero/portrait-480.webp";
  photo
    .decode()
    .then(() => {
      if (!active) return;
      ctx.drawImage(photo, 0, 0, width, height);
      alpha = ctx.getImageData(0, 0, width, height).data;
      ctx.clearRect(0, 0, width, height);
      if (pending) reveal(...pending);
      pending = null;
    })
    .catch(() => {
      /* The silver portrait is available independently. */
    });

  stage.addEventListener("pointermove", interact);
  stage.addEventListener("pointerdown", interact);
  stage.addEventListener("pointerleave", leave);
  stage.addEventListener("pointercancel", clear);
  document.addEventListener("pointerdown", outside);
  window.addEventListener("scroll", clear, { passive: true });
  window.addEventListener("blur", clear);
  return () => {
    active = false;
    stage.removeEventListener("pointermove", interact);
    stage.removeEventListener("pointerdown", interact);
    stage.removeEventListener("pointerleave", leave);
    stage.removeEventListener("pointercancel", clear);
    document.removeEventListener("pointerdown", outside);
    window.removeEventListener("scroll", clear);
    window.removeEventListener("blur", clear);
    clear();
  };
}
