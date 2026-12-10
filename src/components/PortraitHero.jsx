import React, { useRef } from "react";
import SharedPortrait from "./hero/SharedPortrait";
import Sculpture from "./hero/Sculpture";
import useHeroSequence from "./hero/useHeroSequence";
import useMediaQuery from "../utils/useMediaQuery";

function NameReveal() {
  return <h1 className="cover-name" aria-label="Dipti Singh">
    {["Dipti", "Singh"].map(word => <span className="cover-word" aria-hidden="true" key={word}>
      {word}
    </span>)}
  </h1>;
}

export default function PortraitHero() {
  const section = useRef(null);
  const progress = useRef({ value: 0, invalidate: null });
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  useHeroSequence(section, progress, reduced);
  return (
    <>
      <section id="hero" className="cover" ref={section} aria-label="Dipti Singh, AI and backend development">
        <div className="cover-stage">
          <div className="cover-art">
            <Sculpture progress={progress} reduced={reduced} />
            <NameReveal />
            <div className="cover-portrait" aria-hidden="true" />
          </div>
          <div className="cover-foot">
            <p>I build AI and backend systems that turn documents into answers people can use.</p>
            <div className="cover-actions">
              <a className="cover-work" href="#projects">Explore my work <span aria-hidden="true">↗</span></a>
              <a href="https://drive.google.com/file/d/17RocQOvpyXzYUlnz8Jb9a1e4td7qmKsE/view?usp=drivesdk" target="_blank" rel="noopener">Résumé <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <a href="#about" className="cover-scroll" aria-label="Skip the scroll sequence and meet the person behind the code">
            <span className="scroll-meter" aria-hidden="true"><i /></span>Scroll to explore
          </a>
        </div>
      </section>
      <SharedPortrait hero={section} reduced={reduced} />
    </>
  );
}
