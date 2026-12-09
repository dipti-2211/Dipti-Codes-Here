import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const aspect = 1122 / 1402;
const ease = gsap.parseEase("sine.inOut");
const clamp = gsap.utils.clamp(0, 1);
const mix = gsap.utils.interpolate;

// One sticky track spans the two sections. Its bottom edge releases the
// portrait into normal page scrolling exactly at the destination's coordinates.
export default function SharedPortrait({ hero, reduced }) {
  const track = useRef(null);
  const subject = useRef(null);
  const reveal = useRef(null);
  const image = useRef(null);

  useLayoutEffect(() => {
    const route = track.current;
    const photo = subject.current;
    const crop = reveal.current;
    const root = hero.current;
    const stage = root.querySelector(".cover-stage");
    const art = root.querySelector(".cover-art");
    const source = root.querySelector(".cover-portrait");
    const target = root.closest("main").querySelector(".about-portrait-slot");
    const img = image.current;
    let metrics, trigger, frame, active = true;

    function measure() {
      const origin = route.getBoundingClientRect();
      const slot = source.getBoundingClientRect();
      const dest = target.getBoundingClientRect();
      const stageHeight = stage.offsetHeight;
      const width = Math.min(slot.width, slot.height * aspect);
      // Reconstruct object-fit: contain / center bottom in the original slot.
      // Subtract the art's translation, even when refreshing mid-exit.
      const startY = art.offsetTop + slot.bottom - art.getBoundingClientRect().top - width / aspect;
      const destY = dest.top - origin.top;
      const restY = Math.min(startY + stageHeight * .14, stageHeight - dest.height - stageHeight * .08);
      const landing = destY - restY;
      const pinDistance = root.offsetHeight - stageHeight;
      metrics = {
        x: slot.left - origin.left + (slot.width - width) / 2,
        y: startY, width, slotHeight: slot.height, destX: dest.left - origin.left,
        destY, destWidth: dest.width, restY, landing, pinDistance,
        baseWidth: Math.max(width, dest.width),
      };
      photo.style.width = metrics.baseWidth + "px";
      route.style.height = (reduced ? 0 : landing + stageHeight) + "px";
      return landing;
    }

    function paint(distance) {
      const m = metrics;
      const enter = reduced ? 1 : ease(clamp((distance / m.pinDistance - .52) / .29));
      const takeoff = .87 * m.pinDistance;
      const t = reduced ? 1 : clamp((distance - takeoff) / (m.landing - takeoff));
      const blend = ease(t);
      const x = mix(m.x, m.destX, blend);
      // Match the destination's upward scroll velocity in the last few pixels.
      const settle = (m.landing - distance) * Math.pow(t, 6);
      const y = reduced ? m.destY : mix(m.y, m.restY, blend) + settle;
      const scale = mix(m.width, m.destWidth, blend) / m.baseWidth;
      photo.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
      crop.style.opacity = enter;
      crop.style.transform = `translateY(${(1-enter)*.18*m.slotHeight*m.baseWidth/m.width}px) scale(${.91 + .09*enter})`;
      crop.style.clipPath = enter === 1 ? "none" : `inset(0 0 ${50*(1-enter)}% 0)`;
      route.style.visibility = enter === 0 ? "hidden" : "visible";
    }

    function refresh() {
      if (trigger) trigger.refresh();
      else { measure(); paint(0); }
    }
    function scheduleRefresh() {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    }

    if (reduced) refresh();
    else {
      trigger = ScrollTrigger.create({
        trigger: root, start: "top top", end: () => "+=" + measure(),
        onUpdate: self => paint(self.progress * metrics.landing),
        onRefresh: self => paint(self.progress * metrics.landing),
      });
    }
    const observer = new ResizeObserver(scheduleRefresh);
    [root, stage, source, target].forEach(node => observer.observe(node));
    document.fonts?.ready.then(scheduleRefresh);
    img.addEventListener("load", scheduleRefresh);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      img.removeEventListener("load", scheduleRefresh);
      trigger?.kill();
    };
  }, [hero, reduced]);

  return <div ref={track} className="portrait-track">
    <div className="portrait-track-stage">
      <div ref={subject} className="shared-portrait">
        <div ref={reveal} className="portrait-cutout">
          <picture>
            <source type="image/webp" sizes="(max-width: 700px) 85vw, (max-width:1000px) 60vw, min(50vw, 82vh)"
              srcSet="/assets/hero/portrait-480.webp 480w, /assets/hero/portrait-800.webp 800w, /assets/hero/portrait-1122.webp 1122w" />
            <img ref={image} src="/assets/personal/portrait.png" width="1122" height="1402"
              alt="Dipti Singh" decoding="async" onError={event => {
                const img = event.currentTarget;
                const source = img.parentElement.querySelector("source");
                if (source) { source.remove(); img.src = "/assets/personal/portrait.png"; }
              }} />
          </picture>
        </div>
      </div>
    </div>
  </div>;
}
