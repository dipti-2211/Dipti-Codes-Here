import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AuronRobot from "./AuronRobot";
import { projects } from "../constants";
import useMediaQuery from "../utils/useMediaQuery";
import "./work-gallery.css";

gsap.registerPlugin(ScrollTrigger);

const chapters = [
  { name: "waymate", panels: [
    { project: "waymate", film: "waymate-study", action: "Case study", size: "small" },
    { project: "waymate", film: "waymate-demo", action: "Watch demo" },
  ] },
  { name: "auron", panels: [
    { project: "auron", film: "auron", action: "Case study" },
    { project: "auron", film: "auron-robot", robot: true, action: "Website", size: "small" },
  ] },
  { name: "echo", panels: [
    { project: "echo", film: "echo", action: "Case study", extra: "Website" },
    { project: "command", film: "command-route", action: "Website", size: "small" },
  ] },
  { name: "vision", panels: [
    { project: "vision", image: "vision", action: "Case study", size: "small" },
    { project: "vision", film: "vision", action: "Website" },
  ] },
  { name: "automations", panels: [
    { project: "automations", film: "automations", action: "Case study" },
  ] },
];

function linkFor(project, label) {
  if (label !== "Case study") return project.live_demo_link;
  return project.case_study_link || project.source_code_link;
}

function WorkPanel({ panel, ordinal, reduced }) {
  const project = projects.find(item => item.slug === panel.project);
  const ref = useRef(null);
  const video = useRef(null);
  const startTimer = useRef(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [failed, setFailed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [loadScene, setLoadScene] = useState(false);
  const running = enabled && visible && !hidden;
  const poster = panel.image ? "/assets/projects/" + panel.image + ".jpg" : "/assets/work-films/" + panel.film + ".jpg";
  const src = "/assets/work-films/" + panel.film + ".webm";
  const href = linkFor(project, panel.action);
  const automate = project.slug === "automations";
  const toggle = automate ? "Automate" : "Preview";


  useEffect(() => {
    if (!panel.film) return;
    const preload = new IntersectionObserver(([entry]) => {
      if (panel.robot) {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) setLoadScene(false);
      } else if (entry.isIntersecting) {
        setNear(true);
        preload.disconnect();
      }
    }, { rootMargin: "350px" });
    const playback = new IntersectionObserver(([entry]) => {
      clearTimeout(startTimer.current);
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setEnabled(false);
      else if (!reduced) startTimer.current = setTimeout(() => setEnabled(true), 420);
    }, { rootMargin: "0px 0px -18% 0px" });
    const sync = () => setHidden(document.hidden);
    preload.observe(ref.current);
    playback.observe(ref.current.querySelector(".work-picture"));
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(startTimer.current);
      preload.disconnect();
      playback.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [panel.film, panel.robot, reduced]);

  function play(el) {
    el.play().catch(error => {
      if (error.name === "NotAllowedError") setEnabled(false);
    });
  }
  useEffect(() => {
    if (panel.robot && near && running) setLoadScene(true);
    const el = video.current;
    if (!el) return;
    if (near && running && !sceneReady) play(el);
    else el.pause();
  }, [near, running, sceneReady, panel.robot]);

  function toggleFilm() {
    clearTimeout(startTimer.current);
    if (sceneReady) { setEnabled(on => !on); return; }
    const el = video.current;
    if (!el) { setEnabled(true); setLoadScene(true); return; }
    if (enabled && !el.paused) { el.pause(); setEnabled(false); return; }
    // Keep play inside the click for browsers that require a user gesture.
    if (!el.getAttribute("src")) el.src = src;
    setNear(true);
    setEnabled(true);
    play(el);
  }

  return <div className={'work-slot slot-' + (panel.size || 'large')} data-project={panel.project}>
    <article ref={ref} className="work-panel" aria-label={project.name + " " + panel.action}>
      <div className="work-meta">
        <span>{String(ordinal).padStart(2, "0")}</span>
        {panel.film && (!failed || sceneReady) && <button type="button" aria-label={toggle + " " + project.name} aria-pressed={sceneReady ? running : playing} onClick={toggleFilm}>
          {toggle}<span className="work-switch" aria-hidden="true"><i /></span>
        </button>}
      </div>
      <a href={href} className="work-picture" aria-label={panel.action + " — " + project.name}>
        {panel.film && !failed ? <video ref={video} muted playsInline loop preload="none" aria-hidden="true"
          src={near ? src : undefined} poster={poster}
          onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
          : <img src={poster} loading="lazy" alt="" />}
        {panel.robot && near && loadScene && <AuronRobot running={running} onReady={setSceneReady} />}
        <span className="work-curtain" aria-hidden="true" />
        <span className="work-picture-action">{panel.action} ↗</span>
      </a>
      <div className="work-caption"><h3>{project.name}</h3><span>{project.category}</span></div>
      <div className="work-links">
        <a href={href}>{panel.action} ↗</a>
        {panel.extra && <a href={linkFor(project, panel.extra)}>{panel.extra} ↗</a>}
      </div>
    </article>
  </div>;
}

export default function Works() {
  const section = useRef(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  useLayoutEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.from(".work-heading span", {
        yPercent: 110, duration: .92, stagger: .035, ease: "power3.out",
        scrollTrigger: { trigger: ".work-heading", start: "top 97%", once: true },
      });
      for (const slot of section.current.querySelectorAll(".work-slot")) {
        const panel = slot.querySelector(".work-panel");
        const curtain = slot.querySelector(".work-curtain");
        // The smaller cards sweep through the frame while the larger cards drift.
        // Measure the stationary slot so moving the artwork cannot move its trigger.
        const travel = () => {
          const small = slot.classList.contains("slot-small");
          return innerWidth <= 700 ? Math.min(75, innerHeight * .08) : Math.min(innerWidth * (small ? .26 : .0624), innerHeight * (small ? .46 : .11));
        };
        gsap.fromTo(panel, { y: travel }, { y: () => -travel(), ease: "none",
          scrollTrigger: { trigger: slot, start: "top bottom", end: "bottom top", scrub: .65, invalidateOnRefresh: true } });
        gsap.fromTo(curtain, { scaleY: .2 }, {
          scaleY: 0, ease: "power2.out",
          scrollTrigger: { trigger: slot, start: "top 98%", end: "center 68%", scrub: .45, invalidateOnRefresh: true },
        });
      }
    }, section);
    return () => context.revert();
  }, [reduced]);
  useEffect(() => {
    if (location.hash === "#projects") section.current?.scrollIntoView({ behavior: "instant" });
  }, []);
  let ordinal = 0;
  return <section id="projects" className="work-gallery" ref={section} aria-labelledby="work-heading">
    <h2 id="work-heading" className="work-heading" aria-label="Projects">
      {Array.from("Projects").map((letter, i) => <span aria-hidden="true" key={i}>{letter}</span>)}
    </h2>
    {chapters.map(chapter => <div className={"work-chapter chapter-" + chapter.name} key={chapter.name}>
      {chapter.panels.map(panel => <WorkPanel panel={panel} key={panel.film || panel.image} ordinal={++ordinal} reduced={reduced} />)}
    </div>)}
  </section>;
}
