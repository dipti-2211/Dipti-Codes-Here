import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { achievements } from "../constants";
import { trackEvent } from "../utils/analytics";
import { createClockDial } from "./achievementDial";
import "./achievement.css";

gsap.registerPlugin(ScrollTrigger);
const digits = Array.from({ length: 10 }, (_, i) => i);


function RollingYear({ year, chapter }) {
  const leadingReel = useRef(null);
  const previous = useRef({ year, chapter });
  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { year, chapter };
    if (last.year !== year || last.chapter === chapter || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const direction = chapter > last.chapter ? -1 : 1;
    const rest = -Number(year[0]);
    const transform = offset => "translateY(" + (rest + offset) + "em)";
    const roll = leadingReel.current.animate([
      { transform: transform(0), easing: "cubic-bezier(.65,0,.2,1)" },
      { transform: transform(direction), offset: .48, easing: "cubic-bezier(.65,0,.2,1)" },
      { transform: transform(0) },
    ], { duration: 900 });
    return () => roll.cancel();
  }, [year, chapter]);
  return <div className="achievement-year" aria-hidden="true">
    {year.split("").map((digit, position) =>
      <span className="year-window" key={position}>
        <span ref={position === 0 ? leadingReel : undefined} className="year-reel" style={{ "--digit": digit, "--delay": position * 40 + "ms" }}>
          {digits.map(n => <i key={n}>{n}</i>)}
        </span>
      </span>)}
  </div>;
}

export default function Achievement() {
  const section = useRef(null);
  const dialCanvas = useRef(null);
  const [active, setActive] = useState(0);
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
    const dial = createClockDial(dialCanvas.current);
    const media = gsap.matchMedia();
    let refreshFrame;
    media.add({ small: "(max-width:767px)", reduced: "(prefers-reduced-motion: reduce)", all: "all" }, context => {
      const { small, reduced } = context.conditions;
      let marks = [], span = 1, current = -1;
      function measure() {
        marks = entries.map(entry => entry.offsetTop + entry.firstElementChild.offsetHeight / 2);
        span = marks.at(-1) - marks[0];
        rail.style.top = marks[0] + "px";
        rail.style.height = span + "px";
        if (!small) dial.resize();
      }
      function update(progress) {
        const coordinate = marks[0] + progress * span;
        let index = 0;
        // Give the approaching entry focus just before its date passes the marker.
        for (let i = 1; i < marks.length; i++) if (coordinate >= marks[i] - 36) index = i;
        if (index !== current) { current = index; setActive(index); }
        root.style.setProperty("--read", String(progress));
        rail.style.setProperty("--travel", progress * span + "px");
        if (!small && !reduced) dial.draw(progress);
      }
      const focalLine = () => small ? Math.max(innerHeight * .5, header.offsetHeight + 86) : innerHeight * .5;
      const trigger = ScrollTrigger.create({
        trigger: list,
        start: () => { measure(); return "top+=" + marks[0] + " " + focalLine() + "px"; },
        end: () => "+=" + span,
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

  return <section ref={section} id="achievements" className="achievement-story" data-tone={active % 4} aria-labelledby="achievement-heading" data-chapter={active}>
    <div className="achievement-light" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="achievement-layout">
      <div className="achievement-clock">
        <canvas ref={dialCanvas} aria-hidden="true" />
        <p className="achievement-label">Achievements</p>
        <h2 id="achievement-heading">Let’s go back in time.</h2>
        {selected.date ? <RollingYear year={selected.date} chapter={active} /> : <div className="achievement-year">Quiz</div>}
        <p className="achievement-caption">{selected.title}{selected.date && " · " + selected.date}</p>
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
