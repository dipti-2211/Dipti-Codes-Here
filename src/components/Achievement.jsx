import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { achievements } from "../constants";
import { trackEvent } from "../utils/analytics";
import { createClockDial } from "./achievementDial";
import "./achievement.css";

gsap.registerPlugin(ScrollTrigger);
// Each stop is an index into a physical strip. Opposing strips travel in
// opposite directions, while equal digits share a stop across a year change.
const reels = Array.from({ length: 4 }, (_, column) => {
  const digits = [0];
  const stops = [0];
  achievements.forEach(({ date }, index) => {
    const target = Number(date[column]);
    if (index === 0) {
      const direction = column % 2 === 0 ? 1 : -1;
      let digit = 0;
      do {
        digit = (digit + direction + 10) % 10;
        digits.push(digit);
      } while (digit !== target);
    } else if (date === achievements[index - 1].date || target !== digits.at(-1)) {
      digits.push(target);
    }
    stops.push(digits.length - 1);
  });
  return column % 2 === 0 ? { digits, stops } : {
    digits: digits.reverse(), stops: stops.map(stop => digits.length - 1 - stop),
  };
});

function RollingYear() {
  return <div className="achievement-year" aria-hidden="true">
    {reels.map(({ digits, stops }, column) =>
      <span className="year-window" key={column}>
        <span className="year-reel" style={{ "--step": stops[0] }}>
          {digits.map((digit, step) => <i key={step}>{digit}</i>)}
        </span>
      </span>)}
  </div>;
}

export default function Achievement() {
  const section = useRef(null);
  const dialCanvas = useRef(null);
  const [active, setActive] = useState(-1);
  const selected = achievements[active];

  useEffect(() => {
    // The fragment can be resolved before React has mounted the timeline.
    // Leave reloads and history navigation to the browser's scroll restoration.
    const navigation = performance.getEntriesByType("navigation")[0];
    if (location.hash !== "#achievements" || navigation?.type !== "navigate") return;
    const frame = requestAnimationFrame(() => section.current?.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    const root = section.current;
    const list = root.querySelector("ol");
    const rail = root.querySelector(".achievement-rail");
    const header = root.querySelector(".achievement-clock");
    const entries = [...list.querySelectorAll("article")];
    const strips = [...root.querySelectorAll(".year-reel")];
    const dial = createClockDial(dialCanvas.current);
    const media = gsap.matchMedia();
    let refreshFrame;
    media.add({ small: "(max-width:767px)", reduced: "(prefers-reduced-motion: reduce)", all: "all" }, context => {
      const { small, reduced } = context.conditions;
      let marks = [], span = 1, intro = 1, current;
      function measure() {
        marks = entries.map(entry => entry.offsetTop + entry.firstElementChild.offsetHeight / 2);
        span = marks.at(-1) - marks[0];
        intro = Math.round(innerHeight * .32);
        rail.style.top = marks[0] + "px";
        rail.style.height = span + "px";
        if (!small) dial.resize();
      }
      function update(progress) {
        const coordinate = marks[0] - intro + progress * (span + intro);
        let next = marks.findIndex(mark => coordinate < mark);
        if (next < 0) next = marks.length - 1;
        const end = marks[next];
        const length = next === 0 ? intro : Math.min(110, (end - marks[next - 1]) * .55);
        const fraction = Math.max(0, Math.min(1, (coordinate - end + length) / length));
        const index = coordinate >= end - .01 ? next : next - 1;
        const eased = reduced ? Number(index === next) : fraction * fraction * (3 - 2 * fraction);
        reels.forEach(({ stops }, column) => {
          const step = stops[next] + (stops[next + 1] - stops[next]) * eased;
          strips[column].style.setProperty("--step", step);
        });
        const railProgress = Math.max(0, Math.min(1, (coordinate - marks[0]) / span));
        if (index !== current) { current = index; setActive(index); }
        root.style.setProperty("--read", String(railProgress));
        rail.style.setProperty("--travel", railProgress * span + "px");
        if (!small && !reduced) dial.draw(railProgress);
      }
      const focalLine = () => small ? Math.max(innerHeight * .5, header.offsetHeight + 86) : innerHeight * .5;
      const trigger = ScrollTrigger.create({
        trigger: list,
        start: () => { measure(); return "top+=" + marks[0] + " " + (focalLine() + intro) + "px"; },
        end: () => "+=" + (span + intro),
        onUpdate: self => update(self.progress),
        onRefresh: self => { if (!small && reduced) dial.draw(0); update(self.progress); },
      });
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => trigger.refresh());
      });
      observer.observe(list);
      observer.observe(header);
      return () => { observer.disconnect(); cancelAnimationFrame(refreshFrame); };
    });
    return () => media.revert();
  }, []);

  return <section ref={section} id="achievements" className="achievement-story" data-tone={Math.max(active, 0) % 4} aria-labelledby="achievement-heading" data-chapter={active}>
    <div className="achievement-light" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="achievement-layout">
      <div className="achievement-clock">
        <canvas ref={dialCanvas} aria-hidden="true" />
        <p className="folio-index achievement-index"><b>02</b>Achievements</p>
        <h2 id="achievement-heading">Let’s go back in time.</h2>
        <RollingYear />
        <p className="achievement-caption">{selected && selected.title + " · " + selected.date}</p>
      </div>
      <div className="achievement-history">
        <div className="achievement-rail" aria-hidden="true"><i /><b /></div>
        <ol>
          {achievements.map((item, i) => <li key={item.title} aria-current={active === i ? "step" : undefined}>
            <article>
              {item.date && <time dateTime={item.date}>{item.date}</time>}
              <h3>{item.title}</h3>
              <p className="achievement-role">{item.distinction}</p>
              <ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul>
              {item.link && <a href={item.link} target="_blank" rel="noopener noreferrer"
                onClick={() => trackEvent("achievement_link_click", { achievement: item.title })}>{item.linkLabel} <span aria-hidden="true">↗</span></a>}
            </article>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}
