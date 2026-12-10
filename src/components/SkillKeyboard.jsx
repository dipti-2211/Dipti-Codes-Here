import React from "react";
import { SKILLS } from "../constants/skills";
import SkillKeypad from "./SkillKeypad";

export default function SkillKeyboard() {
  return (
    <section
      id="skills"
      className="relative flex h-screen w-full flex-col items-center"
    >
      <p className="folio-index">
        <b>04</b> Technical expertise
      </p>
      <h2 className="text-white text-center font-bold">Skills</h2>
      <div className="w-full min-h-0 flex-1">
        <SkillKeypad />
      </div>
      <details className="skill-list">
        <summary>Browse skills</summary>
        <dl>
          {Object.values(SKILLS).map((skill) => (
            <div key={skill.name}>
              <dt>{skill.label}</dt>
              <dd>{skill.shortDescription}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
