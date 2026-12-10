import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SKILLS } from "../constants/skills";
import useMediaQuery from "../utils/useMediaQuery";
import soundEffects from "../utils/soundEffects";
import LazyMount from "./ui/LazyMount";
import SkillKeypad from "./SkillKeypad";
import SceneBoundary from "./ui/SceneBoundary";

const Spline = lazy(() => import("@splinetool/react-spline"));

function KeyboardScene({ mobile }) {
  const [app, setApp] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const inView = useRef(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const container = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (!app) return;
    const syncPlayback = () => {
      if (inView.current && !document.hidden) {
        app.play();
        setHasEntered(true);
      } else {
        app.stop();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(container.current);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [app]);

  useEffect(() => {
    if (!app) return;
    const keyboard = app.findObjectByName("keyboard");
    if (!keyboard) return;
    app.findObjectByName("text-mobile").visible = mobile;
    app.findObjectByName("text-desktop").visible = !mobile;
    const mobileScale = () => Math.min(.24, container.current.clientWidth / 3250);
    const size = mobile ? mobileScale() : 0.33;
    const objects = app.getAllObjects();
    const caps = objects.filter(obj => obj.name === "keycap");
    for (const obj of objects) {
      if (obj.name === "keycap-desktop") obj.visible = !mobile;
      if (obj.name === "keycap-mobile") obj.visible = mobile;
    }
    gsap.set(keyboard.position, { x: mobile ? 0 : 20, y: 0, z: mobile ? 0 : 40 });
    keyboard.visible = hasEntered;
    if (!hasEntered) return;

    const reveal = gsap.timeline();
    if (reduced) {
      gsap.set(keyboard.scale, { x: size, y: size, z: size });
      caps.forEach(cap => {
        cap.visible = true;
        gsap.set(cap.position, { y: 25 });
      });
    } else {
      reveal.fromTo(keyboard.scale, { x: 0.01, y: 0.01, z: 0.01 },
        { x: size, y: size, z: size, duration: 1.5, ease: "elastic.out(1, 0.6)" });
      caps.forEach((cap, index) => {
        cap.visible = false;
        const start = 0.9 + index * 0.07;
        reveal.set(cap, { visible: true }, start);
        reveal.fromTo(cap.position, { y: 100 }, { y: 25, duration: 0.5, ease: "bounce.out" }, start);
      });
    }
    let bounds;
    if (mobile) {
      bounds = new ResizeObserver(() => {
        const scale = mobileScale();
        gsap.killTweensOf(keyboard.scale);
        gsap.set(keyboard.scale, { x: scale, y: scale, z: scale });
      });
      bounds.observe(container.current);
    }
    return () => { bounds?.disconnect(); reveal.kill(); };
  }, [app, hasEntered, mobile, reduced]);

  useEffect(() => {
    if (!app) return;
    const show = event => {
      const skill = SKILLS[event.target.name];
      app.setVariable("heading", skill?.label || "");
      app.setVariable("desc", skill?.shortDescription || "");
    };
    const press = event => {
      const skill = SKILLS[event.target.name];
      if (!skill || !inView.current || document.hidden ||
          document.activeElement?.closest("input,textarea,select,[contenteditable=true]") ||
          document.querySelector('[aria-modal="true"]')) return;
      show(event);
      setAnnouncement(skill.label + ". " + skill.shortDescription);
      soundEffects.playClick();
    };
    const clear = () => {
      app.setVariable("heading", "");
      app.setVariable("desc", "");
    };
    const listeners = { keyDown: press, keyUp: clear, mouseHover: show, mouseDown: press };
    for (const [type, fn] of Object.entries(listeners)) app.addEventListener(type, fn);
    return () => {
      for (const [type, fn] of Object.entries(listeners)) app.removeEventListener(type, fn);
    };
  }, [app]);

  return <div ref={container} className="w-full h-full" tabIndex={0} role="group" aria-label="3D skill keyboard">
    <output className="sr-only" aria-live="polite">{announcement}</output>
    <Spline onLoad={setApp} scene="/assets/skills-keyboard.spline"><SkillKeypad /></Spline>
  </div>;
}

export default function SkillKeyboard() {
  const mobile = useMediaQuery("(max-width: 768px)");
  return (
    <section
      id="skills"
      className="relative flex h-screen w-full flex-col items-center"
    >
      <p className="folio-index">
        <b>04</b> Technical expertise
      </p>
      <h2 className="text-white text-center font-bold">Skills</h2>
      <LazyMount className="w-full min-h-0 flex-1" rootMargin={mobile ? "150px 0px" : "600px 0px"} unmountWhenFar={mobile}>
        <SceneBoundary fallback={<SkillKeypad />}>
          <Suspense fallback={<SkillKeypad />}><KeyboardScene mobile={mobile} /></Suspense>
        </SceneBoundary>
      </LazyMount>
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
