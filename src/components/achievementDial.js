// Perspective projection of concentric clock faces. The scroll position drives
// the camera, so a stationary or offscreen timeline doesn't run a drawing loop.
export function createClockDial(canvas) {
  const ctx = canvas.getContext("2d");
  const majorTicks = new Path2D(), minorTicks = new Path2D();
  for (let tick = 0; tick < 60; tick++) {
    const major = tick % 5 === 0;
    const path = major ? majorTicks : minorTicks;
    const inset = major ? .922 : .971;
    const angle = tick * Math.PI / 30;
    const x = Math.cos(angle), y = Math.sin(angle);
    path.moveTo(x, y);
    path.lineTo(x * inset, y * inset);
  }
  let width = 0, height = 0;
  return {
    resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelsWide = Math.round(width * dpr);
      const pixelsHigh = Math.round(height * dpr);
      if (canvas.width === pixelsWide && canvas.height === pixelsHigh) return;
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    draw(progress) {
      if (!ctx || !width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width * .51, height * .60);
      const size = Math.min(width, height);
      for (let level = 12; level >= 0; level--) {
        const depth = (level + 13 - progress * 3) % 13;
        const radius = size * 1.35 / (depth + .85);
        if (radius > size * 1.5) continue;
        const alpha = Math.min(1, depth * 1.8, (13-depth)*2) / (1 + depth * .24);
        ctx.save();
        ctx.rotate(level * .26 - progress * .85);
        ctx.strokeStyle = `rgba(232,213,191,${alpha*.16})`;
        ctx.lineWidth = .7;
        ctx.beginPath(); ctx.arc(0, 0, radius, 0, 2*Math.PI); ctx.stroke();
        ctx.save();
        ctx.scale(radius, radius);
        ctx.lineWidth = .6 / radius;
        ctx.strokeStyle = `rgba(232,213,191,${alpha * .13})`;
        ctx.stroke(minorTicks);
        ctx.lineWidth = Math.max(.7 / radius, .004);
        ctx.strokeStyle = `rgba(232,213,191,${alpha * .29})`;
        ctx.stroke(majorTicks);
        ctx.restore();
        ctx.rotate(level + progress * 1.6);
        ctx.strokeStyle = `rgba(229,206,177,${alpha*.10})`;
        ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(radius*.52,0); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },
  };
}
