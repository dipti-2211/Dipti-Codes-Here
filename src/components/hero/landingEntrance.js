// The entrance animates children of the scroll-driven elements. Both motions
// can run together if the visitor starts scrolling during the opening.
export function playLandingEntrance(root, masthead, controller) {
  const { signal } = controller;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || window.scrollY > 2 || (location.hash && location.hash !== "#hero")) {
    return Promise.resolve();
  }

  const animations = [];
  const start = document.timeline.currentTime;
  const ease = "cubic-bezier(.19,.78,.22,1)";
  function animate(element, frames, duration, delay) {
    if (!element) return;
    const animation = element.animate(frames, { duration, delay, easing: ease, fill: "backwards" });
    if (start !== null) animation.startTime = start;
    animations.push(animation);
  }
  function rise(element, pixels, duration, delay, opacity = "1") {
    animate(element, [
      { opacity: 0, translate: `0 ${pixels}px` },
      { opacity, translate: "0 0" },
    ], duration, delay);
  }

  root.classList.add("is-entering");
  root.querySelectorAll(".name-line > span").forEach((word, index) => {
    animate(word, [
      { transform: "translateY(104%) rotate(2deg)" },
      { transform: "translateY(0) rotate(0)" },
    ], 750, index * 85);
  });

  // Keep the studio light fixed. Only the photographic print moves, inside
  // its own crop, before the scroll renderer takes over the finished pose.
  animate(root.querySelector(".photographic-print"), [
    { opacity: 0, scale: "1.055", translate: "0 2%" },
    { opacity: 1, scale: "1", translate: "0 0" },
  ], 870, 260);

  root.querySelectorAll(".opening-copy p > span").forEach((line, i) =>
    rise(line, 10, 510, 580 + i * 48));
  rise(masthead.querySelector(".signature"), 5, 430, 620);
  rise(root.querySelector(".opening-role"), 5, 430, 650, "var(--opening-opacity, 1)");
  rise(root.querySelector(".opening-feature"), 10, 520, 710, "var(--opening-opacity, 1)");
  root.querySelectorAll(".feature-art").forEach((art, i) => {
    animate(art, [
      { opacity: 0, translate: "-12% 12%", rotate: "-3deg" },
      { opacity: 1, translate: "0 0", rotate: "0deg" },
    ], 500, 740 + i * 35);
  });

  // Ease through an early scroll or tap. Keyboard focus and reduced motion
  // reveal the finished state immediately so controls are always usable.
  let accelerated = false;
  const hurry = () => {
    if (accelerated) return;
    accelerated = true;
    animations.forEach(animation => animation.updatePlaybackRate(2.5));
  };
  const finish = () => controller.abort();
  window.addEventListener("scroll", () => { if (window.scrollY > 2) hurry(); }, { signal, passive: true });
  document.addEventListener("pointerdown", hurry, { signal, once: true, passive: true });
  document.addEventListener("focusin", finish, { signal });
  motion.addEventListener("change", finish, { signal });
  signal.addEventListener("abort", () => {
    root.classList.remove("is-entering");
    animations.forEach(animation => animation.cancel());
  }, { once: true });

  return Promise.allSettled(animations.map(animation => animation.finished)).then(finish);
}
