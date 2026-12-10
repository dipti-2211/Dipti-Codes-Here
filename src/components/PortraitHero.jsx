import React, { useEffect, useRef } from "react";
import usePhotographicStory from "./hero/usePhotographicStory";
import About from "./About";
import { projects } from "../constants";
import "./threshold.css";

const auron = projects.find((project) => project.slug === "auron");

function FeaturedBuild() {
  const link = useRef(null);
  const video = useRef(null);
  useEffect(() => {
    const el = video.current,
      target = link.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function pause() {
      el.pause();
    }
    function preview() {
      if (reduced.matches || document.hidden || target.inert) return;
      const rect = target.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      el.currentTime = 0;
      el.play().catch(() => {});
    }
    function finishExcerpt() {
      if (el.currentTime >= 3.4) pause();
    }
    const initial = window.setTimeout(preview, 600);
    target.addEventListener("pointerenter", preview);
    target.addEventListener("focus", preview);
    el.addEventListener("timeupdate", finishExcerpt);
    reduced.addEventListener("change", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearTimeout(initial);
      target.removeEventListener("pointerenter", preview);
      target.removeEventListener("focus", preview);
      el.removeEventListener("timeupdate", finishExcerpt);
      reduced.removeEventListener("change", pause);
      document.removeEventListener("visibilitychange", pause);
      pause();
    };
  }, []);
  return (
    <a
      ref={link}
      className="opening-feature"
      href={auron.source_code_link}
      aria-label="View the Auron source code on GitHub"
    >
      <span className="feature-media" aria-hidden="true">
        <video
          ref={video}
          muted
          playsInline
          preload="none"
          poster="/assets/work-films/auron.jpg"
          src="/assets/work-films/auron.webm"
        />
      </span>
      <span className="feature-title">
        <small>Featured build</small>
        <strong>{auron.name}</strong>
      </span>
      <span className="feature-summary">
        Search for answers in vehicle manuals.
      </span>
      <span className="feature-action">View source</span>
    </a>
  );
}

export default function PortraitHero() {
  const root = useRef(null);
  usePhotographicStory(root);
  return (
    <section
      id="hero"
      ref={root}
      className="portrait-story"
      aria-label="Dipti Singh portfolio"
    >
      <div
        id="about"
        className="overview-anchor"
        tabIndex="-1"
        aria-label="About me"
      />
      <div className="story-stage">
        <div
          className="photograph"
          role="img"
          aria-label="Black and white portrait of Dipti Singh"
        >
          <div className="print-slot">
            <div className="photographic-print">
              <img
                src="/assets/hero/dipti-silver.webp"
                className="studio-subject"
                alt=""
                fetchpriority="high"
              />
              <canvas
                className="portrait-ink"
                width="480"
                height="600"
                aria-hidden="true"
              />
            </div>
          </div>
          <canvas className="portrait-scene" aria-hidden="true" />
        </div>
        <div className="opening-role">
          AI &amp; backend developer <span>Kolkata, India</span>
        </div>
        <div className="opening-copy">
          <h1 aria-label="Dipti Singh">
            <span className="name-line">
              <span>Dipti</span>
            </span>
            <span className="name-line">
              <span>Singh</span>
            </span>
          </h1>
          <p>
            <span>I build AI that reads technical manuals,</span>{" "}
            <span>finds the right passage, and shows its source.</span>{" "}
            <span>I design the backend that makes it work.</span>
          </p>
        </div>
        <FeaturedBuild />
        <div className="story-layout">
          <About />
        </div>
      </div>
    </section>
  );
}
