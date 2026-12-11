import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import { SKILLS } from "../constants/skills";
import useMediaQuery from "../utils/useMediaQuery";
import useSoundCue from "../reactbits/hooks/useSoundCue";
import { bindSkillKeys } from "./bindSkillKeys";
import { skillKeys } from "./skillKeyLayout";
import LazyMount from "./ui/LazyMount";
import SkillKeypad from "./SkillKeypad";
import SceneBoundary from "./ui/SceneBoundary";

const Spline = lazy(() => import("@splinetool/react-spline"));
const keyRestHeight = 25;
const arrows = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 };

function KeyboardScene({ mobile }) {
  const [app, setApp] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const inView = useRef(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const container = useRef(null);
  const focused = useRef(0);
  const [hasEntered, setHasEntered] = useState(false);

  const show = useCallback(name => {
    const skill = SKILLS[name];
    app.setVariable("heading", skill?.label || "");
    app.setVariable("desc", skill?.shortDescription || "");
  }, [app]);

  const select = useCallback(name => {
    focused.current = skillKeys.findIndex(([, id]) => id === name);
    show(name);
    const skill = SKILLS[name];
    setAnnouncement(skill.label + ". " + skill.shortDescription);
  }, [show]);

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
        gsap.set(cap.position, { y: keyRestHeight });
      });
    } else {
      reveal.fromTo(keyboard.scale, { x: 0.01, y: 0.01, z: 0.01 },
        { x: size, y: size, z: size, duration: 1.5, ease: "elastic.out(1, 0.6)" });
      caps.forEach((cap, index) => {
        cap.visible = false;
        const start = 0.9 + index * 0.07;
        reveal.set(cap, { visible: true }, start);
        reveal.fromTo(cap.position, { y: 100 }, { y: keyRestHeight, duration: 0.5, ease: "bounce.out" }, start);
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
    if (!app || !hasEntered) return;
    const { eventContext } = app.eventManager;
    const canvas = eventContext.domElement;
    const keys = new Map();
    eventContext.page.traverse(object => {
      if (!Object.hasOwn(SKILLS, object.name)) return;
      const cap = object.children.find(child => child.name === "keycap");
      if (!cap) return;
      if (object.position.y) app.findObjectById(object.uuid).state = "Base State";
      const face = cap.children.find(child => child.name === "keycap-desktop");
      const geometry = face?.geometry;
      if (geometry && !geometry.boundingBox) geometry.computeBoundingBox();
      const bounds = geometry?.boundingBox;
      const wide = bounds && (bounds.max.x - bounds.min.x) > 1.3 * (bounds.max.z - bounds.min.z);
      keys.set(object.name, { cap, scale: cap.scale.clone(), travel: 0, wide });
    });
    const caps = [...keys.values()].map(key => key.cap);
    function pickKey(event) {
      eventContext.updateRaycaster(event);
      for (const hit of eventContext.raycaster.intersectObjects(caps, true)) {
        let object = hit.object;
        while (object?.visible && object.name !== "keycap") object = object.parent;
        if (object?.visible && object.name === "keycap") return object.parent.name;
      }
    }
    // The scene's original hover action moves the entire key group. Keep
    // hover labels and give the press animation sole control of cap travel.
    const hoverEvents = new AbortController();
    let hovered;
    canvas.addEventListener("pointermove", event => {
      event.stopImmediatePropagation();
      if (event.pointerType === "touch" || event.buttons) return;
      const name = pickKey(event);
      if (name === hovered) return;
      hovered = name;
      show(name);
    }, { capture: true, passive: true, signal: hoverEvents.signal });
    canvas.addEventListener("pointerleave", event => {
      hovered = undefined;
      if (!event.buttons) show();
    }, { signal: hoverEvents.signal });

    const unbind = bindSkillKeys(canvas, {
      pickKey,
      focusedKey: element => element === container.current || element === canvas
        ? skillKeys[focused.current][1] : undefined,
      selectKey: select,
      clearSelection() {
        hovered = undefined;
        show();
      },
      isWideKey: name => keys.get(name)?.wide,
      ownsSceneEvents: true,
      reduced,
      drawKey(name, depth, down) {
        const key = keys.get(name);
        if (reduced || !key?.cap.visible) return;
        const { cap, scale } = key;
        if (down && !key.travel) {
          // Project the board's vertical axis to size the travel in CSS pixels.
          // Moving only the cap lets the deck occlude its skirt and shadow.
          const position = cap.position.clone().setY(keyRestHeight);
          const camera = eventContext.getCamera();
          const rest = cap.parent.localToWorld(position.clone()).project(camera);
          const below = cap.parent.localToWorld(position.setY(keyRestHeight - 1)).project(camera);
          const pixelsPerUnit = Math.abs(rest.y - below.y) * canvas.clientHeight * .5;
          key.travel = Math.min(72, 5 / pixelsPerUnit);
          gsap.killTweensOf(app.findObjectById(cap.uuid).position, "y");
        }
        if (!key.travel) return;
        cap.position.y = keyRestHeight - key.travel * depth;
        cap.scale.copy(scale).multiplyScalar(1 - .013 * depth);
        cap.updateMatrix();
        if (!down && depth === 0) key.travel = 0;
        app.requestRender();
      },
    });
    return () => {
      hoverEvents.abort();
      unbind();
    };
  }, [app, hasEntered, mobile, reduced, select, show]);

  function navigate(event) {
    if (!app || event.target !== container.current || !Object.hasOwn(arrows, event.key)) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(skillKeys.length - 1, focused.current + arrows[event.key]));
    select(skillKeys[index][1]);
  }

  return <div ref={container} className="w-full h-full" tabIndex={0} role="group" aria-label="3D skill keyboard"
    aria-description="Use the arrow keys to choose a skill, then Enter or Space to press its key."
    onKeyDown={navigate}>
    <output className="sr-only" aria-live="polite">{announcement}</output>
    <Spline onLoad={setApp} scene="/assets/skills-keyboard.spline"><SkillKeypad /></Spline>
  </div>;
}

export default function SkillKeyboard() {
  const mobile = useMediaQuery("(max-width: 768px)");
  const { muted, toggleMute } = useSoundCue();
  return (
    <section
      id="skills"
      className="relative flex h-screen w-full flex-col items-center"
    >
      <p className="folio-index">
        AREAS OF EXPERTISE
      </p>
      <h2 className="text-white text-center font-bold">Skills</h2>
      <button type="button" className="skills-sound-toggle" aria-label="Sound effects" aria-pressed={!muted}
        title={muted ? "Unmute sound effects" : "Mute sound effects"} onClick={toggleMute}>
        {muted ? <FiVolumeX aria-hidden="true" /> : <FiVolume2 aria-hidden="true" />}
      </button>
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
