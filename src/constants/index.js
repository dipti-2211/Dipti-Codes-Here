export const resumeUrl = "https://drive.google.com/file/d/17RocQOvpyXzYUlnz8Jb9a1e4td7qmKsE/view?usp=drivesdk";

export const projects = [
  {
    "name": "WayMate",
    "featuredSummary": "Share live locations and alert trusted contacts during a journey.",
    "description": "An Android app for live location sharing, journey check-ins, and emergency escalation. Its Node.js backend connects to n8n over HTTPS and uses Exotel to call trusted contacts. Gemini and Pinecone support route-safety analysis with retrieved risk context.",
    "image": "/assets/personal/waymate-cover.jpg",
    "images": [
      "/assets/personal/waymate-cover.jpg",
      "/assets/personal/waymate.png"
    ],
    "features": [
      "Live location sharing and journey check-ins",
      "Automated calls to trusted contacts",
      "Route-safety analysis with retrieved context"
    ],
    "tags": [
      {
        "name": "Kotlin",
        "color": "text-clay-300"
      },
      {
        "name": "Node.js",
        "color": "text-stone-300"
      },
      {
        "name": "n8n",
        "color": "text-amber-200"
      },
      {
        "name": "Gemini API",
        "color": "text-clay-300"
      },
      {
        "name": "Pinecone",
        "color": "text-stone-300"
      },
      {
        "name": "Exotel",
        "color": "text-amber-200"
      }
    ],
    "source_code_link": "https://github.com/dipti-2211/WayMate",
    "live_demo_link": "https://youtube.com/shorts/tWrGypZhQLI",
    "slug": "waymate",
    "category": "Android application"
  },
  {
    "name": "Auron",
    "featuredSummary": "Find answers in vehicle manuals with links to the source passages.",
    "description": "Upload vehicle manuals, ask a question, and get an answer grounded in the passages Auron retrieves. A React interface talks to FastAPI, ChromaDB retrieves relevant text, and Gemini generates the answer. Supabase authentication and JWT verification scope document access to each user. The app was containerized with Docker and deployed to Render.",
    "image": "/assets/personal/auron-cover.jpg",
    "features": [
      "Document retrieval from vehicle manuals",
      "Per-user document access with JWT verification",
      "Containerized deployment"
    ],
    "tags": [
      {
        "name": "FastAPI",
        "color": "text-clay-300"
      },
      {
        "name": "React",
        "color": "text-stone-300"
      },
      {
        "name": "Supabase",
        "color": "text-amber-200"
      },
      {
        "name": "ChromaDB",
        "color": "text-clay-300"
      },
      {
        "name": "Gemini",
        "color": "text-stone-300"
      },
      {
        "name": "Docker",
        "color": "text-amber-200"
      },
      {
        "name": "Render",
        "color": "text-clay-300"
      }
    ],
    "source_code_link": "https://github.com/dipti-2211/Vechicle-Rag",
    "live_demo_link": "https://auron-vechicle-ai.onrender.com/",
    "slug": "auron",
    "category": "Document AI"
  },
  {
    "name": "Echo",
    "featuredSummary": "Chat with a language model through a mobile-first interface.",
    "description": "A mobile-first chat interface built in React and backed by a Node.js REST API. The backend processes language model requests asynchronously. The interface handles delayed and failed responses within the conversation.",
    "image": "/assets/projects/echo.png",
    "features": [
      "Mobile-first conversation view",
      "Asynchronous language model requests",
      "In-chat feedback for delayed or failed responses"
    ],
    "tags": [
      {
        "name": "React",
        "color": "text-clay-300"
      },
      {
        "name": "Node.js",
        "color": "text-stone-300"
      },
      {
        "name": "REST APIs",
        "color": "text-amber-200"
      },
      {
        "name": "LLM API",
        "color": "text-clay-300"
      }
    ],
    "source_code_link": "https://github.com/dipti-2211/Echo",
    "live_demo_link": "https://echo-ai-chat-bot.vercel.app/",
    "slug": "echo",
    "category": "Conversational AI"
  },
  {
    "name": "Command Centre",
    "featuredSummary": "Track road conditions, landslide risk and vehicles across North-East India.",
    "description": "A logistics dashboard for North-East India that brings road conditions, landslide risk and vehicle locations onto one map.",
    "image": "/assets/projects/command-dashboard.jpg",
    "tags": [
      {
        "name": "React",
        "color": "text-clay-300"
      },
      {
        "name": "Node.js",
        "color": "text-stone-300"
      },
      {
        "name": "FastAPI",
        "color": "text-amber-200"
      },
      {
        "name": "MongoDB",
        "color": "text-clay-300"
      }
    ],
    "source_code_link": "https://github.com/dipti-2211/Northern-Vechicle-Routes",
    "live_demo_link": "https://northeastern-command-centre.onrender.com/",
    "slug": "command",
    "case_study_link": "/case-studies/command-centre.html",
    "category": "GIS dashboard"
  },
  {
    "name": "Vision",
    "featuredSummary": "Shape a 3D particle scene with hand gestures.",
    "description": "A gesture-controlled 3D particle scene. Pinch to contract or expand the particles, or hold a fist to switch shapes.",
    "image": "/assets/projects/vision.jpg",
    "tags": [
      {
        "name": "3D graphics",
        "color": "text-clay-300"
      },
      {
        "name": "Hand tracking",
        "color": "text-stone-300"
      }
    ],
    "source_code_link": "https://github.com/dipti-2211/Vision",
    "live_demo_link": "https://ml-3d-objects.vercel.app/",
    "slug": "vision",
    "category": "Creative coding"
  },
  {
    "name": "Automations",
    "featuredSummary": "Ask a job-role assistant to calculate pay and reply in chat.",
    "description": "A chat-triggered job-role assistant built with n8n. In this demo a local Llama model uses the Calculator tool to work out weekly pay and returns the result in chat. The original workflow connects to Groq and Gmail.",
    "image": "/assets/projects/n8n-job-workflow.png",
    "tags": [
      {
        "name": "n8n",
        "color": "text-clay-300"
      },
      {
        "name": "Groq",
        "color": "text-stone-300"
      },
      {
        "name": "Gmail",
        "color": "text-amber-200"
      }
    ],
    "slug": "automations",
    "source_code_link": "https://github.com/dipti-2211/n8n-Automations",
    "category": "Workflow automation",
    "features": [
      "Input — the chat trigger starts a run with the incoming message.",
      "Context — the agent uses the Groq chat model and conversation memory to interpret follow-up messages.",
      "Action — the Gmail tool gives the agent a way to send the resulting message."
    ]
  }
];

export const achievements = [
  {
    "title": "PARADOX",
    "distinction": "First runner-up · IEEE, IEM Kolkata",
    "date": "2026",
    "points": [
      "My team built a safety app for walkers."
    ],
    "link": "https://lnkd.in/p/dBzxWBrA",
    "linkLabel": "View recognition"
  },
  {
    "title": "LeetCode",
    "distinction": "Data structures & algorithms",
    "date": "2026",
    "points": [
      "Solved over 300 problems, including 149 Medium and 20 Hard."
    ],
    "link": "https://leetcode.com/u/dipti2211/",
    "linkLabel": "View LeetCode profile"
  },
  {
    "title": "Tata Motors",
    "distinction": "Generative AI intern · June–August 2026",
    "date": "2026",
    "points": [
      "Built a retrieval system that let users ask questions about vehicle manuals and get answers grounded in the original passages."
    ],
    "link": "https://lnkd.in/p/deE6qbXP",
    "linkLabel": "View internship certificate"
  },
  {
    "title": "DoubleSlash 4.0",
    "distinction": "Finalist · Jadavpur University",
    "date": "2026",
    "points": [
      "Our team, Cloud 9, built Sentinel Proxy to detect unusual data transfers as they happen.",
      "Received a Visa recognition certificate."
    ],
    "link": "https://lnkd.in/p/dCTrfUEm",
    "linkLabel": "View finalist recognition"
  },
  {
    "title": "Google Cloud Study Jams",
    "distinction": "Cloud computing · Google Cloud",
    "date": "2025",
    "points": [
      "Explored cloud infrastructure, machine learning and serverless systems, and received a Google Cloud swag pack."
    ],
    "link": "https://lnkd.in/p/dN9uePye",
    "linkLabel": "View Google Cloud recognition"
  },
  {
    "title": "MediTrack",
    "distinction": "StatusCode 2.0 finalist · IIIT Kalyani",
    "date": "2025",
    "points": [
      "Built a healthcare companion with my team to organize medical records and help people understand their reports using AI."
    ],
    "link": "https://lnkd.in/p/dPJf4ChW",
    "linkLabel": "View MediTrack project"
  },
  {
    "title": "CryptoQuest",
    "distinction": "First place · EDGE",
    "date": "2025",
    "points": [
      "I solved cryptographic problems under time pressure at EDGE 2025."
    ],
    "link": "https://lnkd.in/p/d5E_V32M",
    "linkLabel": "View recognition"
  },
  {
    "title": "CUR Brains",
    "distinction": "2nd place",
    "date": "2024",
    "points": [],
    "link": "https://lnkd.in/p/dJ9Yttbr",
    "linkLabel": "View result"
  }
];
