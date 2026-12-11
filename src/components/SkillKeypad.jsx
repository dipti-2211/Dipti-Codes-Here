import React, { useEffect, useRef, useState } from "react";
import { SKILLS } from "../constants/skills";
import useMediaQuery from "../utils/useMediaQuery";
import { bindSkillKeys } from "./bindSkillKeys";
import { skillKeys } from "./skillKeyLayout";
import "./skill-keypad.css";

export default function SkillKeypad({ onSelect }) {
  const tray = useRef(null);
  const [selected, setSelected] = useState(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const buttons = new Map([...tray.current.querySelectorAll("[data-skill-key]")].map(button => [button.dataset.skillKey, button]));
    const nameFor = element => element?.closest?.("[data-skill-key]")?.dataset.skillKey;
    return bindSkillKeys(tray.current, {
      pickKey: event => nameFor(document.elementFromPoint(event.clientX, event.clientY)),
      focusedKey: nameFor,
      selectKey: onSelect ?? setSelected,
      selectOnActivation: Boolean(onSelect),
      reduced,
      drawKey(name, depth, pressed) {
        const button = buttons.get(name);
        button.style.setProperty("--key-travel", depth);
        button.dataset.pressed = pressed;
      },
    });
  }, [reduced, onSelect]);

  return <div className="skill-keypad">
    {!onSelect && <output className="keypad-detail" aria-live="polite">
      {selected && <><strong>{SKILLS[selected].label}</strong><span>{SKILLS[selected].shortDescription}</span></>}
    </output>}
    <div className="keypad-tray" ref={tray} role="group" aria-label="Interactive skill keyboard">
      {skillKeys.map(([key, name, x, y]) => (
        <button key={key} type="button" style={{ left: (x - 45) / 9 + "%", top: (y - 30) / 5.4 + "%", backgroundPosition: ((x - 45) / 810 * 100) + "% " + ((y - 30) / 465 * 100) + "%" }} className="skill-key"
          aria-label={SKILLS[name].label} aria-keyshortcuts={key} data-skill-key={name} data-pressed="false" />
      ))}
    </div>
  </div>;
}
