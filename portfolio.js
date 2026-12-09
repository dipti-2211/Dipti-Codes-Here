const projects = {
  auron: {
    title: "Auron",
    type: "Retrieval-augmented generation",
    description:
      "Upload vehicle manuals, ask a question, and get an answer grounded in the passages Auron retrieves. A React interface talks to FastAPI, ChromaDB retrieves relevant text, and Gemini generates the answer. Supabase authentication and JWT verification scope document access to each user. The app was containerized with Docker and deployed to Render.",
    stack: [
      "FastAPI",
      "React",
      "Supabase",
      "ChromaDB",
      "Gemini",
      "Docker",
      "Render",
    ],
    links: [
      ["Open website", "https://auron-vechicle-ai.onrender.com/"],
      ["View code", "https://github.com/dipti-2211/Vechicle-Rag"],
    ],
  },
  waymate: {
    title: "WayMate",
    type: "Android & automation",
    description:
      "An Android app for live location sharing, journey check-ins, and emergency escalation. Its Node.js backend connects to n8n over HTTPS and uses Exotel to call trusted contacts. Gemini and Pinecone support route-safety analysis with retrieved risk context.",
    stack: ["Kotlin", "Node.js", "n8n", "Gemini API", "Pinecone", "Exotel"],
    links: [
      ["Watch demo", "https://youtube.com/shorts/tWrGypZhQLI"],
      ["View code", "https://github.com/dipti-2211/WayMate"],
    ],
  },
  echo: {
    title: "EchoAI",
    type: "Full-stack conversational AI",
    description:
      "A mobile-first chat interface built in React and backed by a Node.js REST API. The backend processes language model requests asynchronously. The interface handles delayed and failed responses within the conversation.",
    stack: ["React", "Node.js", "REST APIs", "LLM API"],
    links: [
      ["Open website", "https://echo-ai-chat-bot.vercel.app/"],
      ["View code", "https://github.com/dipti-2211/Echo"],
    ],
  },
};

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const menu = document.getElementById("menu-toggle");
const navPanel = document.getElementById("nav-panel");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.querySelector("span").textContent = open ? "Close" : "Menu";
  navPanel.hidden = !open;
}
menu.addEventListener("click", () => setMenu(navPanel.hidden));
document.addEventListener("click", (event) => {
  if (
    !navPanel.hidden &&
    (!event.target.closest("header") || event.target.closest("a"))
  )
    setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !navPanel.hidden) {
    setMenu(false);
    menu.focus();
  }
});
const menuArt = navPanel.querySelector("img");
const previews = {
  projects: "assets/echoai.png",
  skills: "assets/keys/python.png",
  contact: "assets/planet/textures/Planet_baseColor.png",
};
navPanel.querySelectorAll("a").forEach((link) => {
  const update = () => {
    menuArt.src = previews[link.hash.slice(1)] || "portrait.png";
  };
  link.addEventListener("pointerenter", update);
  link.addEventListener("focus", update);
});

const rail = document.querySelector(".high-rail");
const strip = document.createElement("div");
strip.className = "highlight-track";
const originals = [...rail.children];
strip.append(...originals);
for (let copy = 0; copy < 2; copy++) {
  for (const card of originals) {
    const duplicate = card.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    strip.append(duplicate);
  }
}
rail.append(strip);
const toggle = document.querySelector(".marquee-toggle");
toggle.addEventListener("click", () => {
  const paused = toggle.getAttribute("aria-pressed") === "false";
  toggle.setAttribute("aria-pressed", String(paused));
  toggle.textContent = paused ? "Resume highlights" : "Pause highlights";
  strip.classList.toggle("paused", paused);
});

const projectKeys = Object.keys(projects);
const sources = {
  auron: "assets/auron.png",
  waymate: "assets/waymate.png",
  echo: "assets/echoai.png",
};
const projectDialog = document.getElementById("project-dialog");
const previous = document.getElementById("prev-project");
const next = document.getElementById("next-project");
let activeProject = 0;
function displayProject(index) {
  activeProject = index;
  const key = projectKeys[index];
  const project = projects[key];
  document.getElementById("project-title").textContent = project.title;
  document.getElementById("project-type").textContent = project.type;
  document.getElementById("project-desc").textContent = project.description;
  const image = document.querySelector("#modal-art img");
  image.src = sources[key];
  image.alt = {
    auron: "Layered illustration from Auron",
    waymate: "WayMate journey planning screen",
    echo: "EchoAI sign-in screen",
  }[key];
  document.getElementById("stack").replaceChildren(
    ...project.stack.map((skill) => {
      const item = document.createElement("li");
      item.textContent = skill;
      return item;
    }),
  );
  document.getElementById("project-links").replaceChildren(
    ...project.links.map(([label, url], i) => {
      const a = document.createElement("a");
      Object.assign(a, {
        href: url,
        textContent: label,
        target: "_blank",
        rel: "noopener",
        className: "button " + (i ? "violet" : "gradient"),
      });
      return a;
    }),
  );
  previous.disabled = index === 0;
  next.disabled = index === projectKeys.length - 1;
}
document.querySelectorAll("[data-project]").forEach((button) =>
  button.addEventListener("click", () => {
    displayProject(projectKeys.indexOf(button.dataset.project));
    projectDialog.showModal();
    projectDialog.scrollTop = 0;
  }),
);
previous.addEventListener("click", () => displayProject(activeProject - 1));
next.addEventListener("click", () => displayProject(activeProject + 1));
projectDialog.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" && !previous.disabled)
    displayProject(activeProject - 1);
  if (e.key === "ArrowRight" && !next.disabled)
    displayProject(activeProject + 1);
});
document
  .getElementById("explore")
  .addEventListener("click", () =>
    document.getElementById("background").showModal(),
  );
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog
    .querySelector("[data-close]")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  });
});

const skills = [
  [
    "python",
    "Python",
    "#346792",
    "Document processing and retrieval pipelines for automotive manuals.",
  ],
  [
    "fastapi",
    "FastAPI",
    "#14847d",
    "Auron’s API handles uploads, authentication, and document questions.",
  ],
  [
    "postgresql",
    "PostgreSQL",
    "#456c90",
    "Relational storage and SQL for backend applications.",
  ],
  ["react", "React", "#13728a", "Responsive interfaces for Auron and EchoAI."],
  [
    "docker",
    "Docker",
    "#1768ac",
    "Containers make the vehicle-document assistant deployable on Render.",
  ],
  [
    "javascript",
    "JavaScript",
    "#97690e",
    "Asynchronous client interactions and server-side application logic.",
  ],
  [
    "typescript",
    "TypeScript",
    "#286ea9",
    "Typed interfaces and application development.",
  ],
  ["nodejs", "Node.js", "#42753a", "Backend APIs for WayMate and EchoAI."],
  [
    "kotlin",
    "Kotlin",
    "#7259ad",
    "Android journey check-ins, location sharing, and escalation in WayMate.",
  ],
  [
    "supabase",
    "Supabase",
    "#267762",
    "Authentication, JWT verification, and per-user document access in Auron.",
  ],
  [
    "cplusplus",
    "C++",
    "#466590",
    "Data structures, algorithms, and competitive problem solving.",
  ],
  [
    "git",
    "Git",
    "#a9513c",
    "Version control for full-stack and open-source projects.",
  ],
  [
    "github",
    "GitHub",
    "#434455",
    "Source repositories for Auron, WayMate, and EchoAI.",
  ],
  ["nextjs", "Next.js", "#454554", "React-based frontend development."],
  [
    "googlecloud",
    "Google Cloud",
    "#407bb0",
    "Cloud Computing Facilitator and StudyJams recognition.",
  ],
];
const keys = document.getElementById("keyboard");
const shortcuts = "qwertasdfgzxcvb";
function selectSkill(i) {
  Array.from(keys.children).forEach((key, n) =>
    key.setAttribute("aria-pressed", String(n === i)),
  );
  document.getElementById("skill-title").textContent = skills[i][1];
  document.getElementById("skill-desc").textContent = skills[i][3];
}
skills.forEach(([id, title, color], i) => {
  const key = document.createElement("button");
  key.className = "key";
  key.type = "button";
  key.setAttribute("aria-label", title);
  key.setAttribute("aria-pressed", String(i === 0));
  key.title = title + " (" + shortcuts[i].toUpperCase() + ")";
  key.style.setProperty("--key", color);
  const mark = document.createElement("img");
  mark.src = "assets/keys/" + id + ".png";
  mark.alt = "";
  mark.loading = "lazy";
  const label = document.createElement("span");
  label.textContent = title;
  key.append(mark, label);
  key.addEventListener("click", () => selectSkill(i));
  key.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") selectSkill(i);
  });
  keys.append(key);
});
document.addEventListener("keydown", (e) => {
  if (
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.closest("input,textarea,dialog,nav") ||
    !navPanel.hidden
  )
    return;
  const rect = keys.getBoundingClientRect();
  const i = shortcuts.indexOf(e.key.toLowerCase());
  if (
    e.key.length === 1 &&
    i >= 0 &&
    rect.top >= 0 &&
    rect.bottom <= innerHeight
  ) {
    selectSkill(i);
    keys.children[i].focus({ preventScroll: true });
  }
});

const form = document.getElementById("contact-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const body =
    data.get("message").trim() +
    "\r\n\r\n" +
    data.get("sender").trim() +
    "\r\n" +
    data.get("email").trim();
  const href =
    "mailto:diptisingh11103@gmail.com?subject=" +
    encodeURIComponent("Portfolio inquiry from " + data.get("sender").trim()) +
    "&body=" +
    encodeURIComponent(body);
  const link = document.createElement("a");
  link.href = href;
  link.textContent = "Reopen draft";
  document
    .getElementById("draft-status")
    .replaceChildren("Send your message from your email app. ", link);
  window.location.href = href;
});

const planet = document.getElementById("planet");
const observer = new IntersectionObserver(
  (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    if (motionPreference.matches) planet.removeAttribute("auto-rotate");
    planet.addEventListener("load", () => {
      document.querySelector(".planet-fallback").hidden = true;
    });
    planet.setAttribute("src", "assets/planet/scene.gltf");
    const script = document.createElement("script");
    script.type = "module";
    script.src = "assets/model-viewer.min.js";
    document.head.append(script);
  },
  { rootMargin: "600px" },
);
observer.observe(planet);

const canvas = document.querySelector(".stars");
const ctx = canvas.getContext("2d");
let stars = [],
  frame = 0;
function sizeStars() {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  stars = Array.from(
    { length: Math.min(145, Math.round((innerWidth * innerHeight) / 7500)) },
    () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 0.75 + 0.25,
      s: 0.001 + Math.random() * 0.004,
    }),
  );
  drawStars(performance.now());
}
function drawStars(t) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const star of stars) {
    const offset = motionPreference.matches ? 0 : t * star.s;
    ctx.fillStyle = "rgba(214,222,255," + (0.32 + 0.38 * star.r) + ")";
    ctx.beginPath();
    ctx.arc(star.x, (star.y + offset) % innerHeight, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
function runStars(t) {
  drawStars(t);
  frame = requestAnimationFrame(runStars);
}
function syncStars() {
  cancelAnimationFrame(frame);
  if (!motionPreference.matches && !document.hidden)
    frame = requestAnimationFrame(runStars);
  else drawStars(0);
}
window.addEventListener("resize", sizeStars);
document.addEventListener("visibilitychange", syncStars);
motionPreference.addEventListener("change", syncStars);
sizeStars();
syncStars();
const phrases = ["document retrieval", "journey safety", "conversational AI"];
let phrase = 0;
setInterval(() => {
  if (document.hidden || motionPreference.matches) return;
  const word = document.getElementById("changing");
  const rect = word.getBoundingClientRect();
  if (rect.top > innerHeight || rect.bottom < 0) return;
  phrase = (phrase + 1) % phrases.length;
  word.textContent = phrases[phrase];
  word.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 });
}, 3200);

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      if (!motionPreference.matches)
        entry.target.animate(
          [
            { opacity: 0, transform: "translateY(22px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 520, easing: "cubic-bezier(.2,.72,.22,1)" },
        );
    }
  },
  { threshold: 0.1 },
);
document
  .querySelectorAll(".section-heading,.timeline li,.project-tile")
  .forEach((el) => revealObserver.observe(el));
