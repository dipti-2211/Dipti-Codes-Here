import React, { useRef } from "react";
import usePhotographicStory from "./hero/usePhotographicStory";
import About from "./About";
import FeaturedBuild from "./hero/FeaturedBuild";
import "./threshold.css";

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
          BUILDING INTELLIGENT SYSTEMS
          <span>AI · ENGINEERING · AUTOMATION</span>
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
            <span>I build intelligent systems that solve real-world problems.</span>{" "}
            <span>From AI applications to scalable backends,</span>{" "}
            <span>I turn complex ideas into functional products.</span>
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
