import React from "react";
import { resumeUrl } from "../constants";

export default function About() {
  return (
    <section className="overview-copy" aria-labelledby="overview-heading">
      <p className="overview-label">About me</p>
      <h2 id="overview-heading" tabIndex={-1}>
        {["Behind the", "intelligence."].map(
          (line) => (
            <span className="line-mask" key={line}>
              <span>{line}</span>{" "}
            </span>
          ),
        )}
      </h2>
      <div className="overview-body">
        <p>
          I'm Dipti Singh, an AI, backend, and automation developer focused on
          building intelligent applications, reliable systems, and practical
          solutions to real-world problems.
        </p>
        <p>
          Currently studying at Techno Main Salt Lake, I explore generative AI,
          Android development, and backend architecture while designing automated
          workflows that reduce manual effort, streamline processes, and make
          technology more efficient.
        </p>
        <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
          View résumé <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
