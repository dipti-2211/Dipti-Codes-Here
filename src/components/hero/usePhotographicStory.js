import { useLayoutEffect } from "react";
import { attachPortraitInk } from "./portraitInk";
import { playLandingEntrance } from "./landingEntrance";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const mix = (a, b, t) => a + (b - a) * t;
function phase(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Wrap the browser's actual lines, keeping each paragraph a single readable
// text block. Rebuild from its original string whenever the column changes.
function maskParagraph(p) {
  const text = p.textContent.trim();
  p.textContent = text;
  const node = p.firstChild;
  const range = document.createRange();
  const lines = [];
  let start = 0,
    lastTop;
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) continue;
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const top = range.getBoundingClientRect().top;
    if (lastTop !== undefined && Math.abs(top - lastTop) > 1) {
      lines.push(text.slice(start, i));
      start = i;
    }
    lastTop = top;
  }
  lines.push(text.slice(start));
  p.replaceChildren(
    ...lines.map((line) => {
      const mask = document.createElement("span");
      const ink = document.createElement("span");
      mask.className = "line-mask";
      ink.textContent = line;
      mask.append(ink);
      return mask;
    }),
  );
}

export default function usePhotographicStory(ref, compact, reduced) {
  useLayoutEffect(() => {
    const root = ref.current;
    const anchor = root.querySelector("#about");
    const heading = root.querySelector("#overview-heading");
    const stage = root.querySelector(".story-stage");
    const slot = root.querySelector(".print-slot");
    const opening = root.querySelector(".opening-copy");
    const words = [...opening.querySelectorAll(".name-line")];
    const intro = opening.querySelector("p");
    const feature = root.querySelector(".opening-feature");
    const overview = root.querySelector(".overview-copy");
    const sheet = root.querySelector(".photographic-print");
    const subject = sheet.querySelector(".studio-subject");
    const ink = sheet.querySelector(".portrait-ink");
    const canvas = root.querySelector(".portrait-scene");
    const masthead = document.querySelector(".folio-masthead");
    const entrance = new AbortController();
    const entered = playLandingEntrance(root, masthead, entrance);
    const overviewLabel = overview.querySelector(".overview-label");
    const resumeLink = overview.querySelector("a");
    const shortDesktop = window.matchMedia("(max-height: 579px)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let stop, brushScene;
    function pick(clientX, clientY) {
      if (brushScene) return brushScene.pick(clientX, clientY);
      const crop = sheet.getBoundingClientRect();
      if (
        clientX < crop.left ||
        clientX > crop.right ||
        clientY < crop.top ||
        clientY > crop.bottom
      )
        return null;
      const box = subject.getBoundingClientRect();
      if (!box.height) return null;
      return {
        u: (clientX - box.left) / box.width,
        v: (clientY - box.top) / box.height,
        screenHeight: box.height,
      };
    }
    function setup() {
      stop?.();
      if (reduced || (!compact && shortDesktop.matches)) return;
      root.classList.add("is-spatial");
      let active = true,
        scene,
        lost = false,
        raf = 0,
        metrics,
        lines;
      let targetX = 0,
        targetY = 0,
        mouseX = 0,
        mouseY = 0;
      const playhead = { progress: 0 };
      const overviewStart = compact ? 0.37 : 0.65;
      let lastProgress, lastFrame, timeline, lastParagraphWidth, lastParagraphFont;
      function measure() {
        if (!active) return;
        const bounds = stage.getBoundingClientRect(),
          dest = slot.getBoundingClientRect();
        const styles = getComputedStyle(root);
        metrics = {
          w: stage.clientWidth,
          h: stage.clientHeight,
          startW: dest.width,
          startH: dest.height,
          left: dest.left - bounds.left,
          top: dest.top - bounds.top,
          photoH: Number(styles.getPropertyValue("--subject-height")),
          photoX: Number(styles.getPropertyValue("--subject-x")),
          photoY: Number(styles.getPropertyValue("--subject-y")),
        };
        const paragraphs = overview.querySelectorAll(".overview-body p");
        const width = paragraphs[0].getBoundingClientRect().width;
        const font = getComputedStyle(paragraphs[0]).font;
        if (width !== lastParagraphWidth || font !== lastParagraphFont) {
          paragraphs.forEach(maskParagraph);
          lines = [...overview.querySelectorAll(".line-mask > span")];
          lastParagraphWidth = width;
          lastParagraphFont = font;
        }
        lastProgress = undefined;
        timeline?.scrollTrigger.refresh();
        schedule();
      }
      function paint() {
        raf = 0;
        if (!active || !metrics) return;
        const m = metrics,
          { w, h } = m;
        const p = playhead.progress;
        const moving =
          Math.abs(targetX - mouseX) + Math.abs(targetY - mouseY) > 0.001;
        const scrolled = lastProgress !== p;
        if (!scrolled && !moving) return;
        mouseX = moving ? mix(mouseX, targetX, 0.2) : targetX;
        mouseY = moving ? mix(mouseY, targetY, 0.2) : targetY;
        lastProgress = p;

        const enter = phase(p, 0.025, 0.91);
        // Interpolate magnification logarithmically so equal steps in the
        // middle of the dolly feel like equal changes in apparent size.
        const sourcePhotoH = 1.79 * m.startH;
        const endScale = Math.max(1.15, (m.photoH * h) / sourcePhotoH);
        const planeScale = 1 + 0.045 * enter;
        const zoom = Math.pow(endScale / 1.045, enter);
        const magnification = zoom * planeScale;
        // Extend the photographic backing only where the original aspect
        // ratio would leave a border. The portrait keeps its own aspect ratio.
        const sheetW =
          planeScale *
          mix(m.startW, Math.max(m.startW, (w * 1.065) / endScale), enter);
        const sheetH =
          planeScale *
          mix(m.startH, Math.max(m.startH, (h * 1.065) / endScale), enter);
        const projectedW = sheetW * zoom,
          projectedH = sheetH * zoom;
        const startX = m.left + m.startW / 2;
        const x = mix(startX, w / 2, enter);
        const y = mix(m.top + m.startH / 2, h / 2, enter);
        const portraitH = sourcePhotoH * magnification + 3 * (1 - enter);
        const portraitW = (portraitH * 1122) / 1402;
        const center = mix(startX, w * m.photoX, enter);
        const top = mix(m.top + m.startH * 0.025, h * m.photoY, enter);
        const imageH = portraitH / projectedH,
          imageW = portraitW / projectedW;
        const imageX = 0.5 + (center - x) / projectedW - imageW / 2;
        const imageY = 0.5 + (top - y) / projectedH;
        const frame = {
          w,
          h,
          x,
          y,
          sheetW,
          sheetH,
          zoom,
          enter,
          imageX,
          imageY,
          imageW,
          imageH,
          pointerX: mouseX * 0.0025 * (1 - enter),
          pointerY: mouseY * 0.0018 * (1 - enter),
        };
        lastFrame = frame;
        if (scene && !lost) {
          scene.render(frame);
        } else {
          sheet.style.width = sheetW + "px";
          sheet.style.height = sheetH + "px";
          sheet.style.transform = `translate3d(${x - m.left - sheetW / 2}px,${y - m.top - sheetH / 2}px,0) scale(${zoom})`;
          sheet.style.setProperty("--solid-to", 78 + 21 * enter + "%");
          const placement = `height:${imageH * 100}%;left:${(imageX + imageW / 2) * 100}%;top:${imageY * 100}%`;
          subject.style.cssText = placement;
          ink.style.cssText = placement;
        }
        if (moving && p < 0.91) schedule();
        if (!scrolled) return;
        const separate = phase(p, 0.05, compact ? 0.52 : 0.43);
        const splitDistance = w * (compact ? 0.48 : 0.28);
        const titleOpacity = 1 - phase(p, 0.12, compact ? 0.47 : 0.39);
        words.forEach((word, i) => {
          word.style.transform = `translate3d(${(i ? 1 : -1) * separate * splitDistance}px,0,0)`;
          word.style.opacity = titleOpacity;
        });
        const openingOpacity = 1 - phase(p, 0.085, compact ? 0.36 : 0.21);
        intro.style.opacity = openingOpacity;
        stage.style.setProperty("--opening-opacity", openingOpacity);
        feature?.toggleAttribute("inert", p >= 0.2);
        const navAway = enter * (1 - phase(p, 0.62, 0.92));
        masthead.style.setProperty("--nav-lift", -navAway * 6 + "px");
        masthead.style.setProperty("--nav-ink", 1 - navAway * 0.57);
        const readingLight = compact ? phase(p, 0.2, 0.62) : phase(p, 0.46, 0.78);
        stage.style.setProperty("--reading-light", readingLight);
        overview.style.visibility = p > (compact ? 0.34 : 0.62) ? "visible" : "hidden";
        overview.inert = p < (compact ? 0.74 : 0.84);
        if (p >= 0.98 && document.activeElement === anchor) {
          heading.focus({ preventScroll: true });
        }
        overviewLabel.style.opacity = phase(p, overviewStart, compact ? 0.52 : 0.755);
        lines.forEach((line, i) => {
          const delay = (i / Math.max(lines.length - 1, 1)) * (compact ? 0.28 : 0.16);
          const start = overviewStart + delay;
          line.style.transform = `translateY(${(1 - phase(p, start, start + 0.15)) * 115}%)`;
        });
        resumeLink.style.opacity = compact ? phase(p, 0.74, 0.91) : phase(p, 0.84, 0.95);
      }
      function schedule() {
        if (!raf && active) raf = requestAnimationFrame(paint);
      }
      function pointer(e) {
        if (!fine.matches || playhead.progress >= .91) return;
        targetX = (e.clientX / metrics.w) * 2 - 1;
        targetY = 1 - (e.clientY / metrics.h) * 2;
        schedule();
      }
      function center() {
        targetX = targetY = 0;
        schedule();
      }
      function contextLost(e) {
        e.preventDefault();
        lost = true;
        brushScene = undefined;
        root.classList.remove("has-webgl");
        lastProgress = undefined;
        paint();
      }
      function contextRestored() {
        lost = false;
        if (scene && lastFrame) {
          brushScene = scene;
          scene.updateInk(false);
          scene.render(lastFrame);
          root.classList.add("has-webgl");
        }
      }
      measure();
      timeline = gsap.to(playhead, {
        progress: 1,
        ease: "none",
        onUpdate: schedule,
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + (root.offsetHeight - stage.clientHeight),
          scrub: true,
        },
      });
      paint();
      const observer = new ResizeObserver(measure);
      observer.observe(stage);
      observer.observe(slot);
      document.fonts.ready.then(() => { lastParagraphFont = undefined; measure(); });
      stage.addEventListener("pointermove", pointer);
      stage.addEventListener("pointerleave", center);
      // Three r149 reads image.width/height when allocating texture storage.
      const portrait = new Image();
      portrait.src = subject.currentSrc || subject.src;
      entered.then(() => {
        if (active) return Promise.all([import("./photographicScene"), portrait.decode()]);
      })
        .then(result => {
          if (!active || !result) return;
          const [module] = result;
          scene = module.createPhotographicScene(canvas, portrait, ink);
          if (!scene) return;
          brushScene = scene;
          canvas.addEventListener("webglcontextlost", contextLost);
          canvas.addEventListener("webglcontextrestored", contextRestored);
          scene.render(lastFrame);
          root.classList.add("has-webgl");
        })
        .catch(() => {
          /* The CSS print follows the same measured path. */
        });
      stop = () => {
        active = false;
        cancelAnimationFrame(raf);
        observer.disconnect();
        timeline.scrollTrigger.kill();
        timeline.kill();
        stage.style.removeProperty("--reading-light");
        stage.style.removeProperty("--opening-opacity");
        feature?.removeAttribute("inert");
        stage.removeEventListener("pointermove", pointer);
        stage.removeEventListener("pointerleave", center);
        canvas.removeEventListener("webglcontextlost", contextLost);
        canvas.removeEventListener("webglcontextrestored", contextRestored);
        brushScene = undefined;
        scene?.dispose();
        root.classList.remove("is-spatial", "has-webgl");
        overview.inert = false;
        overview.querySelectorAll(".overview-body p").forEach((p) => {
          p.textContent = p.textContent.trim();
        });
        [
          overview,
          sheet,
          subject,
          ink,
          intro,
          ...words,
          ...overview.querySelectorAll("[style]"),
        ].forEach((el) => el.removeAttribute("style"));
        masthead.style.removeProperty("--nav-lift");
        masthead.style.removeProperty("--nav-ink");
        stop = undefined;
      };
    }
    function focusStaticOverview() {
      if (!root.classList.contains("is-spatial")) heading.focus({ preventScroll: true });
    }
    setup();
    const detachInk = attachPortraitInk(stage, ink, pick, (visible) =>
      brushScene?.updateInk(visible),
    );
    anchor.addEventListener("focus", focusStaticOverview);
    if (!compact && !reduced) shortDesktop.addEventListener("change", setup);
    return () => {
      entrance.abort();
      detachInk();
      shortDesktop.removeEventListener("change", setup);
      anchor.removeEventListener("focus", focusStaticOverview);
      stop?.();
    };
  }, [ref, compact, reduced]);
}
