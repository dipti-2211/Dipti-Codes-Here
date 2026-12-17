import { useRef, useState } from "react";
import { projects } from "../../constants";
import "./featured-build.css";

const builds = [
  ...projects.filter(project => project.slug === "auron"),
  ...projects.filter(project => project.slug !== "auron"),
];

export default function FeaturedBuild() {
  const [selected, setSelected] = useState(0);
  const cards = useRef(null);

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
    cards.current.children[next].focus({ preventScroll: true });
  }

  return (
    <nav className="opening-feature" aria-label="Featured builds">
      <div className="feature-stack" ref={cards} style={{ "--project-count": builds.length }}>
        {builds.map((build, index) => (
          <a className="feature-card" key={build.slug} data-current={index === selected}
            href={build.case_study_link || build.source_code_link} target="_blank" rel="noopener noreferrer"
            onPointerEnter={event => { if (event.pointerType !== "touch") setSelected(index); }}
            onFocus={() => setSelected(index)} onClick={() => setSelected(index)}
            onKeyDown={event => navigate(event, index)}>
            <span className="feature-art"><img alt="" src={build.thumbnail || build.image} decoding="async" draggable="false" /></span>
            <span className="feature-card-name">{build.name}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
