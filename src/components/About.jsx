import React from "react";

export default function About() {
  return (
    <section className="overview-copy" aria-labelledby="overview-heading">
      <p className="overview-label">About me</p>
      <h2 id="overview-heading" tabIndex={-1}>
        {["Behind the", "intelligence.", "Engineering", "what matters."].map(
          (line) => (
            <span className="line-mask" key={line}>
              <span>{line}</span>{" "}
            </span>
          ),
        )}
      </h2>
      <div className="overview-body">
        <p>
          I'm Dipti Singh, an AI and backend developer building intelligent
          systems, reliable backend architectures, and practical solutions to
          complex problems.
        </p>
        <p>
          I study at Techno Main Salt Lake. My work spans retrieval-augmented
          generation, Android development, and the APIs behind both.
        </p>
        <a href="/Dipti_Resumes.pdf" download>
          Download résumé <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
