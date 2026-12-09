import React, { useEffect, useRef, useState } from "react";
import { SKILLS } from "../constants/skills";
import soundEffects from "../utils/soundEffects";
import "./skill-keypad.css";

// Face centres in the 900 × 540 render of the original Spline keyboard.
const keys = [
  ["1","js",230,237], ["2","ts",300,207], ["3","html",370,178], ["4","css",441,149], ["5","react",512,120], ["6","vue",582,90],
  ["q","nextjs",271,285], ["w","tailwind",342,256], ["e","nodejs",413,226], ["r","express",483,197], ["t","postgres",554,168], ["y","mongodb",625,139],
  ["a","git",314,333], ["s","github",385,304], ["d","prettier",456,275], ["f","npm",526,245], ["g","firebase",597,216], ["h","wordpress",668,187],
  ["z","linux",357,382], ["x","docker",428,353], ["c","nginx",499,324], ["v","aws",569,294], ["b","vim",640,265], ["n","vercel",711,236],
];
const shortcuts = new Map(keys.map(([key, name]) => [key, name]));

export default function SkillKeypad() {
  const root = useRef(null);
  const [selected, setSelected] = useState(null);
  const [pressed, setPressed] = useState(null);

  function press(name) {
    setSelected(name);
    setPressed(name);
    soundEffects.playClick();
  }

  useEffect(() => {
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) setPressed(null);
    });
    observer.observe(root.current);
    const down = event => {
      if (!visible || event.repeat || event.altKey || event.metaKey || event.ctrlKey ||
          document.hidden || document.querySelector('[aria-modal="true"]') ||
          event.target.closest?.("input,textarea,select,[contenteditable=true]")) return;
      const name = shortcuts.get(event.key.toLowerCase());
      if (name) press(name);
    };
    const up = event => {
      const name = shortcuts.get(event.key.toLowerCase());
      if (name) setPressed(current => current === name ? null : current);
    };
    const release = () => setPressed(null);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);
    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, []);

  return <div className="skill-keypad" ref={root}>
    <output className="keypad-detail" aria-live="polite">
      {selected && <><strong>{SKILLS[selected].label}</strong><span>{SKILLS[selected].shortDescription}</span></>}
    </output>
    <div className="keypad-tray" role="group" aria-label="Interactive skill keyboard">
      {keys.map(([key, name, x, y]) => {
        return <button key={key} type="button" style={{ left: (x - 45) / 9 + "%", top: (y - 30) / 5.4 + "%", backgroundPosition: ((x - 45) / 810 * 100) + "% " + ((y - 30) / 465 * 100) + "%" }} className="skill-key"
          aria-label={SKILLS[name].label} aria-keyshortcuts={key} data-pressed={pressed === name}
          onPointerDown={event => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            press(name);
          }}
          onLostPointerCapture={() => setPressed(null)}
          onKeyDown={event => { if (!event.repeat && ["Enter"," "].includes(event.key)) press(name); }}
          onKeyUp={event => { if (["Enter"," "].includes(event.key)) setPressed(null); }}
          onBlur={() => setPressed(null)} onClick={() => setSelected(name)}>
        </button>;
      })}
    </div>
  </div>;
}
