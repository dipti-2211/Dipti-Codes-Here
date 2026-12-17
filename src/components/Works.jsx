import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
    { project: "auron", film: "auron-robot", action: "Website", size: "small" },
  ] },
  { name: "echo", panels: [
    { project: "echo", film: "echo", action: "Case study", extra: "Website" },
    { project: "command", film: "command-route", action: "Case study", extra: "Website", size: "small" },
  ] },
  { name: "vision", panels: [
    { project: "vision", film: "vision", action: "Case study", extra: "Website" },
  ] },
  { name: "automations", panels: [
    { project: "automations", film: "job-role-chat", poster: true, action: "Case study" },
  ] },
];

function linkFor(project, label) {
  if (label !== "Case study") return project.live_demo_link;
  return project.case_study_link || project.source_code_link;
}

function animatePanel(slot) {
  return gsap.context(() => {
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
    if (slot.matches('[data-project="vision"], [data-project="automations"]')) {
      gsap.from(panel.querySelectorAll(".work-caption, .work-abstract, .work-links"), {
        y: 22, opacity: .65, stagger: .09, duration: .55, ease: "power2.out",
        scrollTrigger: { trigger: panel.querySelector(".work-caption"), start: "top 98%", once: true },
      });
    }
  }, slot);
}

function WorkPanel({ panel, reduced }) {
  const project = projects.find(item => item.slug === panel.project);
  const slot = useRef(null);
  const video = useRef(null);
  const startTimer = useRef(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [failed, setFailed] = useState(false);
  const running = enabled && visible && !hidden;
  const poster = panel.film && !panel.poster ? "/assets/work-films/" + panel.film + ".jpg" : project.image;
  const src = "/assets/work-films/" + panel.film + ".webm";
  const href = linkFor(project, panel.action);

  useEffect(() => {
    if (near) return;
    // Prepare the poster and scroll effects before the slot comes on screen.
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        preload.disconnect();
      }
    }, { rootMargin: "800px 0px" });
    preload.observe(slot.current);
    return () => preload.disconnect();
  }, [near]);

  useLayoutEffect(() => {
    if (!near || reduced) return;
    const context = animatePanel(slot.current);
    return () => context.revert();
  }, [near, reduced]);

  useEffect(() => {
    if (!near || !panel.film) return;
    const playback = new IntersectionObserver(([entry]) => {
      clearTimeout(startTimer.current);
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setEnabled(false);
      else if (!reduced) startTimer.current = setTimeout(() => setEnabled(true), 420);
    }, { rootMargin: "0px 0px -18% 0px" });
    const sync = () => setHidden(document.hidden);
    sync();
    playback.observe(slot.current.querySelector(".work-picture"));
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(startTimer.current);
      playback.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [near, panel.film, reduced]);

  function play(el) {
    el.play().catch(error => {
      if (error.name === "NotAllowedError") setEnabled(false);
    });
  }
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (near && running) play(el);
    else el.pause();
  }, [near, running]);

  function toggleFilm() {
    clearTimeout(startTimer.current);
    const el = video.current;
    if (!el) return;
    if (enabled && !el.paused) { el.pause(); setEnabled(false); return; }
    // Keep play inside the click for browsers that require a user gesture.
    if (!el.getAttribute("src")) el.src = src;
    setNear(true);
    setEnabled(true);
    play(el);
  }

  return <div ref={slot} className={'work-slot slot-' + (panel.size || 'large')} data-project={panel.project}>
    <article className="work-panel" aria-label={project.name + " " + panel.action}>
      <div className="work-meta">
        {panel.film && !failed && <button type="button" aria-label={"Preview " + project.name} aria-pressed={playing} onClick={toggleFilm}>
          Preview<span className="work-switch" aria-hidden="true"><i /></span>
        </button>}
      </div>
      <a target="_blank" rel="noopener noreferrer" href={href} className="work-picture" aria-label={panel.action + " — " + project.name}>
        {panel.film && !failed ? <video ref={video} muted playsInline loop preload="none" aria-hidden="true"
          src={near ? src : undefined} poster={near ? poster : undefined}
          onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
          : <img src={poster} loading="lazy" alt="" />}
        <span className="work-curtain" aria-hidden="true" />
        <span className="work-picture-action">{panel.action} ↗</span>
      </a>
      <div className="work-caption"><h3>{project.name}</h3><span>{project.category}</span></div>
      {panel.action === "Case study" && <p className="work-abstract">{project.description}</p>}
      <div className="work-links">
        <a target="_blank" rel="noopener noreferrer" href={href}>{panel.action} ↗</a>
        {panel.extra && <a target="_blank" rel="noopener noreferrer" href={linkFor(project, panel.extra)}>{panel.extra} ↗</a>}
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
    }, section);
    return () => context.revert();
  }, [reduced]);
  useEffect(() => {
    if (location.hash === "#projects") section.current?.scrollIntoView({ behavior: "instant" });
  }, []);
  return <section id="projects" className="work-gallery" ref={section} aria-labelledby="work-heading">
    <p className="folio-index">FROM CONCEPT TO CODE</p>
    <h2 id="work-heading" className="work-heading" aria-label="Projects">
      {Array.from("Projects").map((letter, i) => <span aria-hidden="true" key={i}>{letter}</span>)}
    </h2>
    {chapters.map(chapter => <div className={"work-chapter chapter-" + chapter.name} key={chapter.name}>
      {chapter.panels.map(panel => <WorkPanel panel={panel} key={panel.project + panel.action} reduced={reduced} />)}
    </div>)}
  </section>;
}
