import { motion } from "framer-motion";
import React, { useRef, useState } from "react";

import { SectionWrapper } from "../hoc";
import useMagnetic from "../reactbits/hooks/useMagnetic";
import useSoundCue from "../reactbits/hooks/useSoundCue";
import { styles } from "../styles";
import { slideIn } from "../utils/motion";
import { EarthCanvas } from "./canvas";
import SceneBoundary from "./ui/SceneBoundary";
import LazyMount from "./ui/LazyMount";
import Toast from "./ui/toast";

const Contact = () => {
  const pending = useRef(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [toast, setToast] = useState({
    open: false,
    message: "",
    type: "success",
  });
  const { play } = useSoundCue("notification");
  const { ref: submitButtonRef, style: magneticStyle } = useMagnetic({
    radius: 90,
    strength: 0.35,
  });

  const handleChange = (e) => {
    const { target } = e;
    const { name, value } = target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setSending(true);
    setToast(current => ({ ...current, open: false }));
    try {
      const data = new FormData(event.currentTarget);
      for (const [name, value] of data) data.set(name, value.trim());
      if (!data.get("name") || !data.get("message")) {
        setToast({ open: true, type: "error", message: "Please enter your name and a message." });
        return;
      }
      const response = await fetch(event.currentTarget.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        const message = result?.errors?.map(error => error.message).join(" ")
          || "Your message could not be sent. Please try again.";
        setToast({ open: true, type: "error", message });
        return;
      }
      setForm({ name: "", email: "", message: "" });
      setToast({ open: true, type: "success", message: "Thanks for reaching out. Your message has been sent to Dipti." });
      play("notification");
    } catch {
      setToast({ open: true, type: "error", message: "Delivery could not be confirmed. You can email diptisingh11103@gmail.com directly." });
    } finally {
      pending.current = false;
      setSending(false);
    }
  };

  return (
    <>
      {toast.open && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, open: false })}
        />
      )}
      <div className="w-full min-h-screen">
        <h2 className="text-white text-center font-black md:text-[60px] sm:text-[50px] xs:text-[40px] text-[30px] px-4">
          Let's Work Together
        </h2>
        <div className="xl:mt-12 flex xl:flex-row flex-col-reverse gap-6 lg:gap-10 overflow-hidden text-white px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={slideIn("left", "tween", 0.2, 1)}
            className="flex-[0.75] w-full xl:w-[40rem] bg-[#111111] p-4 sm:p-6 lg:p-8 rounded-2xl"
          >
            <p className={`text-[#e3b998] ${styles.sectionSubText}`}>
              Get in touch
            </p>
            <h3
              className={`${styles.sectionHeadText} text-[28px] sm:text-[32px] lg:text-[36px]`}
            >
              Contact.
            </h3>

            <form
              action="https://formspree.io/f/mqpbergb"
              method="post"
              aria-busy={sending}
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-6 sm:gap-8"
              id="contact-form"
            >
              <label className="flex flex-col">
                <span className="font-medium text-[#e3b998] mb-2 sm:mb-4 text-sm sm:text-base">
                  Full name
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  readOnly={sending}
                  maxLength={100}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  className="bg-[#080808] py-3 sm:py-4 px-4 sm:px-6 placeholder:text-[#fafafa8a] rounded-lg outline-none border-none font-medium text-sm sm:text-base w-full"
                />
              </label>
              <label className="flex flex-col">
                <span className="font-medium text-[#e3b998] mb-2 sm:mb-4 text-sm sm:text-base">
                  Email Address
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  readOnly={sending}
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="bg-[#080808] py-3 sm:py-4 px-4 sm:px-6 placeholder:text-[#fafafa8a] rounded-lg outline-none border-none font-medium text-sm sm:text-base w-full"
                />
              </label>
              <label className="flex flex-col">
                <span className="font-medium text-[#e3b998] mb-2 sm:mb-4 text-sm sm:text-base">
                  Your Message
                </span>
                <textarea
                  rows={5}
                  name="message"
                  required
                  readOnly={sending}
                  maxLength={5000}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project"
                  className="bg-[#080808] py-3 sm:py-4 px-4 sm:px-6 placeholder:text-[#fafafa8a] rounded-lg outline-none border-none font-medium text-sm sm:text-base w-full resize-none"
                />
              </label>

              <button
                ref={submitButtonRef}
                type="submit"
                disabled={sending}
                style={magneticStyle}
                className="bg-[#080808] py-3 px-6 sm:px-8 rounded-xl outline-none w-fit text-white font-bold shadow-md shadow-primary text-sm sm:text-base hover:bg-[#242424] transition-colors duration-200"
              >
                {sending ? "Sending…" : "Send message"}
              </button>
            </form>
          </motion.div>

          <motion.div
            variants={slideIn("right", "tween", 0.2, 1)}
            className="xl:flex-1 my-auto h-[300px] sm:h-[350px] md:h-[450px] lg:h-[550px] w-full"
          >
            <LazyMount
              className="w-full h-full"
              rootMargin="150px 0px"
              unmountWhenFar
            >
              <SceneBoundary fallback={<img src="/assets/personal/earth.jpg" className="w-full h-full object-contain" alt="Stylized planet Earth" />}><EarthCanvas /></SceneBoundary>
            </LazyMount>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default SectionWrapper(Contact);
