import React from "react";
const certificates = [
  [
    "Google Cloud",
    "Cloud Computing Facilitator and Study Jams",
    "https://lnkd.in/p/d_thPZSX",
  ],
  [
    "AWS Training & Certification",
    "Machine learning, Amazon SageMaker and AWS for Games",
    "https://lnkd.in/p/d5DTW5cY",
  ],
  [
    "Forage",
    "AWS Solutions Architecture job simulation",
    "https://lnkd.in/p/deQ_jgaY",
  ],
];
export default function ProfessionalRecord() {
  return (
    <div className="professional-record">
      <section id="experience" className="record-section">
        <p className="folio-index">
          <b>05</b> Professional experience
        </p>
        <h2>
          Generative AI at <em>Tata Motors.</em>
        </h2>
        <p className="record-date">June–August 2026 · Jamshedpur</p>
        <p>
          I built a retrieval system for vehicle manuals. It finds relevant
          passages by meaning and grounds the assistant’s answers in the source
          documentation.
        </p>
        <a href="https://lnkd.in/p/deE6qbXP">Internship certificate ↗</a>
      </section>
      <section id="certifications" className="record-section">
        <h2 className="folio-index credential-heading">
          <b>06</b> Certifications
        </h2>
        {certificates.map(([name, subject, url]) => (
          <div className="credential" key={name}>
            <h3>{name}</h3>
            <p>{subject}</p>
            <a href={url} aria-label={name + " certificate"}>
              Certificate ↗
            </a>
            {name === "Google Cloud" && (
              <a href="https://lnkd.in/p/dmFNQtf4">Study Jams ↗</a>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
