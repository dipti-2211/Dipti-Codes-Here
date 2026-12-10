import React, { lazy, Suspense, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import AudioProvider from "./reactbits/context/ReactBitsAudioProvider";
import Navbar from "./components/Navbar";
import PortraitHero from "./components/PortraitHero";
import Achievement from "./components/Achievement";
import Works from "./components/Works";
import SkillKeyboard from "./components/SkillKeyboard";
import ProfessionalRecord from "./components/ProfessionalRecord";
import "./index.css";
import "./portrait.css";
import "./editorial.css";

const Contact = lazy(() => import("./components/Contact"));

function App() {
  useLayoutEffect(() => {
    // The browser can resolve a fresh fragment before React mounts its target.
    const navigation = performance.getEntriesByType("navigation")[0];
    if (navigation?.type !== "navigate" || !["#about", "#contact"].includes(location.hash)) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <div className="relative z-0" style={{ backgroundColor: "#090909" }}>
          <a
            className="sr-only focus:not-sr-only focus:fixed z-50"
            href="#hero"
          >
            Skip to content
          </a>
          <Navbar />
          <main className="relative">
            <PortraitHero />

            <Achievement />
            <Works />
            <SkillKeyboard />
            <ProfessionalRecord />
            <div id="contact">
              <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
                <Contact />
              </Suspense>
            </div>
          </main>
          <footer className="flex flex-wrap justify-center items-center gap-6 py-8 text-secondary text-sm">
            <a href="https://github.com/dipti-2211">GitHub</a>
            <a href="https://www.linkedin.com/in/dipti-singh-3b0274309/">
              LinkedIn
            </a>
            <a href="mailto:diptisingh11103@gmail.com">Email</a>
          </footer>
        </div>
      </AudioProvider>
    </MotionConfig>
  );
}

createRoot(document.getElementById("root")).render(<App />);
