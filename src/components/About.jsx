import { motion } from "framer-motion";
import React from "react";
import { RiBriefcase4Fill, RiRobot2Fill } from "react-icons/ri";
import { SectionWrapper } from "../hoc";
import useMagnetic from "../reactbits/hooks/useMagnetic";
import { styles } from "../styles";
import { trackEvent } from "../utils/analytics";
import { fadeIn, textVariant } from "../utils/motion";

const About = () => {
  const { ref: resumeButtonRef, style: magneticStyle } = useMagnetic({
    radius: 100,
    strength: 0.3,
  });

  return (
    <div className="about-layout">
      <div className="about-copy">
        <motion.div variants={textVariant()}>
          <h2 className={styles.sectionHeadText}>The Person Behind the Code</h2>
        </motion.div>

        <motion.p
          variants={fadeIn("", "", 0.1, 1)}
          className="mt-4 text-secondary text-[17px] max-w-3xl leading-[30px]"
        >
          I’m Dipti, a B.Tech computer science student at Techno Main Salt Lake. During my Generative AI internship at Tata Motors, I built a system that retrieved passages from vehicle manuals to answer technical questions. My work spans retrieval-augmented generation, Android development, and the APIs behind both.
        </motion.p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a href="/Dipti_Resumes.pdf" download
            ref={resumeButtonRef}
            style={magneticStyle}
            className="px-6 py-3 text-white bg-gradient-to-r from-clay-600 to-clay-700 rounded-md shadow-md hover:bg-gradient-to-r hover:from-clay-700 hover:to-clay-800 focus:outline-none focus:ring-2 focus:ring-clay-400 focus:ring-opacity-50"

          >
            <span className="font-semibold flex gap-1.5 items-center">
              <RiBriefcase4Fill />
              Download résumé
            </span>
          </a>

          <a
            href="https://echo-ai-chat-bot.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("chat_open")}
            className="px-6 py-3 text-white rounded-md border border-[#c9976d]/60 bg-[#c9976d]/15 shadow-md transition-colors duration-200 hover:bg-[#c9976d]/30 focus:outline-none focus:ring-2 focus:ring-[#c9976d] focus:ring-opacity-60"
          >
            <span className="font-semibold flex gap-1.5 items-center">
              <RiRobot2Fill />
              Try EchoAI
            </span>
          </a>
        </div>
      </div>
      <div className="about-portrait-slot" aria-hidden="true" />
    </div>
  );
};

export default SectionWrapper(About, "about");
