import { useLayoutEffect, useRef, useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiArrowUpRight, FiFileText, FiMail } from "react-icons/fi";
import { SiCodechef, SiLeetcode } from "react-icons/si";
import { resumeUrl } from "../constants";
import "./contact.css";

const contacts = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/dipti-singh-3b0274309/", Icon: FaLinkedin },
  { label: "Email Dipti", href: "mailto:diptisingh11103@gmail.com", Icon: FiMail },
  { label: "GitHub", href: "https://github.com/dipti-2211", Icon: FaGithub },
  { label: "Résumé", href: resumeUrl, Icon: FiFileText },
  { label: "CodeChef", href: "https://www.codechef.com/users/dipti2211", Icon: SiCodechef },
  { label: "LeetCode", href: "https://leetcode.com/u/dipti2211/", Icon: SiLeetcode },
];
const emptyForm = { name: "", email: "", message: "" };

async function playConfirmation() {
  const sound = new Audio("/assets/sounds/notification.mp3");
  sound.volume = 0.5;
  await sound.play();
}

export default function Contact() {
  const section = useRef(null);
  const pending = useRef(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState(null);

  useLayoutEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.revealed = "true";
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    section.current.querySelectorAll("[data-reveal]").forEach(el => {
      el.dataset.revealed = "false";
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending.current) return;
    const element = event.currentTarget;
    const data = new FormData(element);
    for (const [name, value] of data) data.set(name, value.trim());
    if (!data.get("name") || !data.get("message")) {
      const name = data.get("name") ? "message" : "name";
      element.elements.namedItem(name).focus();
      setFeedback({ kind: "error", text: "Please enter your name and a message." });
      return;
    }

    pending.current = true;
    setSending(true);
    setFeedback(null);
    try {
      const response = await fetch(element.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setFeedback({
          kind: "error",
          text: result?.errors?.map(error => error.message).join(" ") || "Your message could not be sent. Please try again.",
        });
        return;
      }
      setForm(emptyForm);
      setFeedback({ kind: "success", text: "Thanks for reaching out. Your message has been sent to Dipti." });
      playConfirmation().catch(() => { /* Delivery succeeded even if playback is blocked. */ });
    } catch {
      setFeedback({ kind: "error", text: "Delivery could not be confirmed. Try again or use the email icon to reach Dipti directly." });
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  return (
    <section className="contact-letter" aria-labelledby="contact-heading" ref={section}>
      <div className="contact-inner">
        <header className="contact-intro" data-reveal>
          <div>
            <p className="folio-index">Contact</p>
            <h2 id="contact-heading">
              <span><span>Let’s work</span></span>{" "}
              <span><em>together.</em></span>
            </h2>
          </div>
          <div className="contact-postage" aria-hidden="true">
            <div className="contact-postmark"><i /><i /><i /></div>
            <div className="contact-stamp">
              <div className="contact-stamp-face">
                <img src="/assets/hero/dipti-silver.webp" loading="lazy" decoding="async" alt="" />
                <span>Dipti Singh</span>
              </div>
              <small>Kolkata, India</small>
            </div>
          </div>
        </header>

        <div className="contact-paper">
          <form id="contact-form" action="https://formspree.io/f/mqpbergb" method="post"
            onSubmit={handleSubmit} aria-busy={sending} data-reveal>
            <label className="contact-field">
              <span>Full name</span>
              <input type="text" name="name" autoComplete="name" placeholder="Your name" required
                maxLength={100} readOnly={sending} value={form.name} onChange={handleChange} />
            </label>
            <label className="contact-field">
              <span>Email address</span>
              <input type="email" name="email" autoComplete="email" placeholder="you@example.com" required
                maxLength={254} readOnly={sending} value={form.email} onChange={handleChange} />
            </label>
            <label className="contact-field">
              <span>Your message</span>
              <textarea name="message" rows={2} placeholder="What would you like to build?" required
                maxLength={5000} readOnly={sending} value={form.message} onChange={handleChange} />
            </label>
          </form>

          <footer className="contact-actions">
            <nav aria-label="Contact Dipti">
              {contacts.map(({ label, href, Icon }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                  <Icon aria-hidden="true" focusable="false" />
                </a>
              ))}
            </nav>
            <button type="submit" form="contact-form" className="contact-send" disabled={sending}>
              {sending ? "Sending…" : "Send message"} <FiArrowUpRight aria-hidden="true" />
            </button>
          </footer>
          <p className="contact-feedback" role="status" aria-live="polite" aria-atomic="true"
            data-kind={feedback?.kind}>{feedback?.text}</p>
        </div>
      </div>
    </section>
  );
}
