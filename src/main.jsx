import React, { lazy, Suspense, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import AudioProvider from "./reactbits/context/ReactBitsAudioProvider";
import Navbar from "./components/Navbar";
import PortraitHero from "./components/PortraitHero";
import Achievement from "./components/Achievement";
import Works from "./components/Works";
import SkillKeyboard from "./components/SkillKeyboard";
import "./index.css";
import "./portrait.css";
import "./editorial.css";

const Contact = lazy(() => import("./components/Contact"));

function App() {
  useLayoutEffect(() => {
    const { hash } = location;
    const type = performance.getEntriesByType("navigation")[0]?.type;
    const reloadSkills = type === "reload" && hash === "#skills";
    if (!reloadSkills && (type !== "navigate" || !["#about", "#skills", "#contact"].includes(hash))) return;

    // Wait for the browser to finish restoring the existing position on reload.
    let frame;
    const placeSection = () => {
      frame = requestAnimationFrame(() => {
        if (location.hash !== hash || (reloadSkills && scrollY > 2)) return;
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      });
    };
    if (reloadSkills && document.readyState !== "complete") {
      window.addEventListener("pageshow", placeSection, { once: true });
    } else {
      placeSection();
    }
    return () => {
      window.removeEventListener("pageshow", placeSection);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <AudioProvider>
      <div className="relative z-0" style={{ backgroundColor: "#090909" }}>
        <button type="button"
          className="sr-only focus:not-sr-only focus:fixed z-50"
          onClick={() => document.getElementById("main-content")?.focus()}
        >
          Skip to content
        </button>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="relative">
          <PortraitHero />

          <Achievement />
          <Works />
          <SkillKeyboard />
          <div id="contact">
            <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
              <Contact />
            </Suspense>
          </div>
        </main>
      </div>
    </AudioProvider>
  );
}

createRoot(document.getElementById("root")).render(<App />);
