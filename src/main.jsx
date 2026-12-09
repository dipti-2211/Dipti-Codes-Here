import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import AudioProvider from "./reactbits/context/ReactBitsAudioProvider";
import CursorProvider from "./reactbits/context/ReactBitsCursorProvider";
import PortfolioBackground from "./components/PortfolioBackground";
import Navbar from "./components/Navbar";
import PortraitHero from "./components/PortraitHero";
import ElasticCursor from "./components/ElasticCursor";
import About from "./components/About";
import Achievement from "./components/Achievement";
import Works from "./components/Works";
import SkillKeyboard from "./components/SkillKeyboard";
import "./index.css";
import "./portrait.css";

const Contact = lazy(() => import("./components/Contact"));

function App() {
  return (
    <MotionConfig reducedMotion="user"><CursorProvider><AudioProvider>
      <div className="relative z-0" style={{ backgroundColor: "#171515" }}>
        <a className="sr-only focus:not-sr-only focus:fixed z-50" href="#hero">Skip to content</a>
        <Navbar /><ElasticCursor />
        <main className="relative">
          <PortraitHero />
          <PortfolioBackground>
          <About /><Achievement /><Works /><SkillKeyboard />
          <div id="contact">
            <Suspense fallback={<div style={{minHeight:"100vh"}} />}><Contact /></Suspense>
          </div>
          </PortfolioBackground>
        </main>
        <footer className="flex flex-wrap justify-center items-center gap-6 py-8 text-secondary text-sm">
          <a href="https://github.com/dipti-2211">GitHub</a>
          <a href="https://www.linkedin.com/in/dipti-singh-3b0274309/">LinkedIn</a>
          <a href="mailto:diptisingh11103@gmail.com">Email</a>
          <a href="/planet/license.txt">Earth model credit</a>
        </footer>
      </div>
    </AudioProvider></CursorProvider></MotionConfig>
  );
}

createRoot(document.getElementById("root")).render(<App />);
