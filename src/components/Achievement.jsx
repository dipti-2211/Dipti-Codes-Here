import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { achievements } from "../constants";
import { trackEvent } from "../utils/analytics";
import { createClockDial } from "./achievementDial.js";
import useMilestoneChime from "./useMilestoneChime";
import "./achievement.css";

gsap.registerPlugin(ScrollTrigger);
const years = [...new Set(achievements.map(item => item.date))];
const columns = Array.from(years[0], (_, column) => {
  const digits = [];
  const stops = years.map(year => {
    if (year[column] !== digits.at(-1)) digits.push(year[column]);
    return digits.length - 1;
  });
  return { digits, stops };
});

function RollingYear({ year }) {
  const stop = years.indexOf(year);
  return <div className="achievement-year" aria-hidden="true">
    {columns.map(({ digits, stops }, column) => <span className="year-window" key={column}>
      <span className="year-reel" style={{ "--step": stops[stop] }}>
        {digits.map((digit, i) => <i key={i}>{digit}</i>)}
      </span>
    </span>)}
  </div>;
}

export default function Achievement() {
  const section = useRef(null);
  const heading = useRef(null);
  const canvas = useRef(null);
  const [active, setActive] = useState(0);
  const selected = achievements[active];
  const chime = useMilestoneChime(heading);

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
    const media = gsap.matchMedia();
    let refreshFrame;
    media.add({ small: "(max-width:767px)", reduced: "(prefers-reduced-motion: reduce)", all: "all" }, context => {
      const { small, reduced } = context.conditions;
      const backdrop = small ? null : createClockDial(canvas.current);
      let marks = [], span = 1, current;
      function measure() {
        marks = entries.map(entry => entry.offsetTop + entry.firstElementChild.offsetHeight / 2);
        span = Math.max(1, marks.at(-1) - marks[0]);
        rail.style.top = marks[0] + "px";
        rail.style.height = span + "px";
        backdrop?.resize();
      }
      function update(progress, scrolling) {
        const coordinate = marks[0] + progress * span;
        // Switch when the next date reaches the reading line. Long entries
        // stay highlighted while their description passes through it.
        const next = marks.findIndex(mark => mark > coordinate + 1);
        const index = next < 0 ? marks.length - 1 : Math.max(0, next - 1);
        if (index !== current) {
          if (scrolling && current !== undefined) {
            const bounds = root.getBoundingClientRect();
            if (bounds.top < innerHeight && bounds.bottom > 0) chime();
          }
          current = index;
          setActive(index);
        }
        if (!reduced) backdrop?.draw(progress);
        root.style.setProperty("--read", String(progress));
        rail.style.setProperty("--travel", progress * span + "px");
      }
      const focalLine = () => small ? Math.max(innerHeight * .5, header.offsetHeight + 56) : innerHeight * .5;
      const trigger = ScrollTrigger.create({
        trigger: list,
        start: () => { measure(); return "top+=" + marks[0] + " " + focalLine() + "px"; },
        end: () => "+=" + span,
        onUpdate: self => update(self.progress, !ScrollTrigger.isRefreshing),
        onRefresh: self => { if (reduced) backdrop?.draw(0); update(self.progress, false); },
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
  }, [chime]);

  return <section ref={section} id="achievements" className="achievement-story" data-tone={active % 4} aria-labelledby="achievement-heading" data-chapter={active}>
    <div className="achievement-light" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="achievement-layout">
      <div className="achievement-clock">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="clock-heading">
          <p className="folio-index achievement-index">Achievements</p>
          <h2 id="achievement-heading" ref={heading}>Let’s go back in time.</h2>
        </div>
        <RollingYear year={selected.date} />
        <div className="clock-controls">
          <p className="achievement-caption"><span key={selected.title}>{selected.title}</span></p>
        </div>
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
