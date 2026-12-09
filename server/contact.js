import express from "express";
import { rateLimit } from "express-rate-limit";
import nodemailer from "nodemailer";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { parseEnv } from "node:util";

const recipient = "diptisingh11103@gmail.com";
const unavailable = `Email delivery is unavailable. You can reach me at ${recipient}.`;

async function gmailMailer() {
  let settings = {};
  if (!process.env.GMAIL_APP_PASSWORD) {
    const config = path.join(homedir(), ".config", "dipti-portfolio", "mail.env");
    try {
      settings = parseEnv(await readFile(config, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  const sender = process.env.GMAIL_USER || settings.GMAIL_USER || recipient;
  const password = (process.env.GMAIL_APP_PASSWORD || settings.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");
  if (!password) return null;
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    auth: { user: sender, pass: password },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  return { sender, transport };
}

export function createContactApp(getMailer = gmailMailer) {
  const app = express();
  app.disable("x-powered-by");
  app.post("/", rateLimit({
    windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: "draft-7", legacyHeaders: false,
    message: { error: "Too many attempts. Please try again in ten minutes." },
  }), express.json({ limit: "40kb" }), async (req, res) => {
    if (!req.is("application/json")) return res.status(415).json({ error: "Use a JSON submission." });
    const fields = req.body || {};
    const name = typeof fields.name === "string" ? fields.name.trim() : "";
    const email = typeof fields.email === "string" ? fields.email.trim() : "";
    const message = typeof fields.message === "string" ? fields.message.trim() : "";
    if (!name || name.length > 100 || /[\x00-\x1f\x7f]/.test(name) ||
        email.length > 254 || !/^[^\s@<>,;:"\\\x00-\x1f\x7f]+@[^\s@<>,;:"\\\x00-\x1f\x7f]+\.[^\s@<>,;:"\\\x00-\x1f\x7f]+$/.test(email) ||
        !message || message.length > 5000) {
      return res.status(400).json({ error: "Enter your name, a valid email address, and a message of up to 5,000 characters." });
    }
    try {
      const mailer = await getMailer();
      if (!mailer) return res.status(503).json({ error: unavailable });
      const receipt = await mailer.transport.sendMail({
        from: { name: "Dipti Singh Portfolio", address: mailer.sender },
        to: recipient,
        replyTo: { name, address: email },
        subject: `Portfolio enquiry from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
      if (!receipt.accepted?.includes(recipient)) return res.status(502).json({ error: unavailable });
      return res.json({ sent: true });
    } catch (error) {
      console.error("Contact mail delivery failed", error.code || "MAIL_ERROR");
      return res.status(502).json({ error: unavailable });
    }
  });
  app.all("/", (_req, res) => res.set("Allow", "POST").status(405).json({ error: "Use POST to send a message." }));
  app.use((error, _req, res, _next) => {
    const tooLarge = error.type === "entity.too.large";
    res.status(tooLarge ? 413 : 400).json({ error: tooLarge ? "Message is too large." : "Invalid submission." });
  });
  return app;
}
