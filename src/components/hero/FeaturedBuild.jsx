import React, { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { projects } from "../../constants";
import useMediaQuery from "../../utils/useMediaQuery";
import "./featured-build.css";

const builds = [
  ...projects.filter(project => project.slug === "auron"),
  ...projects.filter(project => project.slug !== "auron"),
];

export default function FeaturedBuild() {
  const [selected, setSelected] = useState(0);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const copy = useRef(null);
  const buttons = useRef(null);
  const project = builds[selected];

  useLayoutEffect(() => {
    if (reduced) return;
    const reveal = gsap.fromTo(copy.current.querySelectorAll(".feature-reveal"),
      { yPercent: 72, opacity: 0.25 },
      { yPercent: 0, opacity: 1, duration: 0.32, stagger: 0.025, ease: "power3.out", overwrite: "auto" }
    );
    return () => reveal.revert();
  }, [selected, reduced]);

  function navigate(event, index) {
    let next;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % builds.length; break;
      case "ArrowLeft": next = (index + builds.length - 1) % builds.length; break;
      case "Home": next = 0; break;
      case "End": next = builds.length - 1; break;
      default: return;
    }
    event.preventDefault();
    buttons.current.children[next].focus({ preventScroll: true });
  }

  return (
    <section className="opening-feature" aria-label="Featured build">
      <div className="feature-info" ref={copy}>
        <div className="feature-meta">
          <span className="feature-label">Featured build</span>
          <span className="feature-progress" aria-hidden="true">
            {builds.map((item, i) => <i key={item.slug} data-current={i === selected} />)}
          </span>
        </div>
        <div className="feature-heading">
          <a target="_blank" rel="noopener noreferrer" className="feature-reveal" href={project.case_study_link || project.source_code_link}>
            {project.name}<span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="feature-description" aria-live="polite" aria-atomic="true">
          <p className="feature-reveal"><span className="sr-only">{project.name}. </span>{project.featuredSummary}</p>
        </div>
      </div>
      <div className="feature-stack" ref={buttons} role="group" aria-label="Select a featured project"
        style={{ "--project-count": builds.length }}>
        {builds.map((build, index) => (
          <button className="feature-card" type="button" key={build.slug}
            aria-pressed={index === selected} aria-label={build.name}
            onPointerEnter={event => { if (event.pointerType !== "touch") setSelected(index); }}
            onFocus={() => setSelected(index)} onClick={() => setSelected(index)}
            onKeyDown={event => navigate(event, index)}>
            <span className="feature-art"><img alt="" src={build.image} draggable="false" /></span>
            <span className="feature-card-name" aria-hidden="true">{build.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
