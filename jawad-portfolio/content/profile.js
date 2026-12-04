/*
 * ─────────────────────────────────────────────────────────────
 *  ALL THE TEXT ON THE WEBSITE LIVES HERE.
 *  Edit this file, save, and refresh the browser (restart the
 *  server if you run `npm start`; `npm run dev` reloads by itself).
 *
 *  Anything left as an empty string "" is simply hidden on the site.
 * ─────────────────────────────────────────────────────────────
 */

module.exports = {
  // ── Basics ────────────────────────────────────────────────
  fullName: "Mohammed Abdul Jawad Ali Khan",
  shortName: "Jawad",
  logoName: "Jawad Ali Khan",
  born: "2005-11-06", // age is calculated automatically
  city: "Yousufguda, Hyderabad",
  headline: "Aspiring AI Engineer · NLP, LLMs & applied machine learning",
  tagline: "I build AI that's useful for real people, and I don't stop until it works.",

  // ── Links (paste yours in; empty ones are hidden) ─────────
  links: {
    email: "muhammadabduljawadalikhan@gmail.com",
    linkedin: "https://www.linkedin.com/in/jawad006/",
    github: "https://github.com/MA-jawad",
    resume: "https://drive.google.com/file/d/1KtXcbAAk9oyOxIBmKMXqU9MrwVOpPF0b/view?usp=sharing", // set Drive sharing to "Anyone with the link"
  },

  // ── STEP 1 · Section 1: WHO I AM ──────────────────────────
  whoIAm: {
    summary:
      "I'm Jawad, a 21-year-old final-year student at IIITDM Kurnool from Hyderabad. For the last two years I've gone deep into NLP, transformers and large language models, building projects that put AI to work on real problems like farming, air pollution and campus life.",
    personality:
      "Friends describe me with one idea: I never quit. When I care about something I go all in, whether that's a research problem, a side project, a workout or a game I'm trying to master. I keep going until it's done properly.",
    traits: ["Never-give-up attitude", "Passionate", "Self-driven", "Grinder"],
    hobbies: [
      { label: "Gym", note: "Consistency is a skill too." },
      { label: "Outdoor sports", note: "Getting away from the screen." },
      { label: "Gaming", note: "Yes, I grind those too." },
      { label: "Cooking", note: "Experiments I can actually eat." },
    ],
  },

  education: [
    {
      school: "IIITDM Kurnool",
      detail: "B.Tech, final year",
      branch: "Artificial Intelligence & Data Science",
      score: "CGPA 7.7 (current)",
      when: "Graduating 2027",
    },
    {
      school: "Resonance Junior College",
      detail: "Intermediate (Class 11–12)",
      score: "958 / 1000 (95.8%)",
      when: "",
    },
    {
      school: "Narayana High School",
      detail: "Class 10",
      score: "CGPA 10 / 10",
      when: "",
    },
  ],

  experience: [
    {
      org: "Samsung Innovation Campus (SIC)",
      role: "Program participant: Generative AI",
      when: "Current",
      note: "Hands-on training in generative AI. This website is my Lab 2 project.",
    },
    {
      org: "Indian Space Lab (ISL)",
      role: "Intern",
      when: "",
      note: "Learned how drones work inside, both hardware and software, and the basics of rocketry: modelling, fin design, and pressure & stress analysis. Also studied how drones and space technology support disaster management.",
      link: "https://drive.google.com/file/d/1XFxvCp6XUaAwRa_qHFNXzyUNMt2J4LUZ/view?usp=sharing",
      linkLabel: "View certificate",
    },
  ],

  // ── STEP 1 · Section 2: MY SKILLS ─────────────────────────
  skills: {
    intro:
      "My strongest area is language AI: NLP, transformers and LLMs, which I've worked on almost every week for two years. Python is my main language, and I can build a working web front-end around my models when a project needs one.",
        groups: [
      {
        title: "AI & Machine Learning",
        level: "Core strength",
        items: [
          "Natural Language Processing",
          "Transformers",
          "Large Language Models",
          "RAG (retrieval-augmented generation)",
          "Image-based disease detection",
          "Forecasting & spatial interpolation",
        ],
      },
      {
        title: "Data Mining & Big Data",
        level: "Hands-on",
        items: ["ARIMA & time-series forecasting", "Data mining techniques", "Hadoop"],
      },
      {
        title: "Frameworks & Libraries",
        level: "Hands-on",
        items: ["TensorFlow", "NLTK", "Node.js", "LangGraph (learning now)"],
      },
      {
        title: "Programming",
        level: "Strong foundations",
        items: ["Python", "Data Structures & Algorithms", "C"],
      },
      {
        title: "CS Fundamentals",
        level: "Coursework",
        items: [
          "Computer Networks (DCCN)",
          "Operating Systems",
          "Computer Organization & Architecture",
        ],
      },
      {
        title: "Web",
        level: "Working knowledge",
        items: ["HTML", "CSS", "JavaScript", "Node.js", "Dashboards"],
      },
    ],
    soft: [
      { title: "Persistence", note: "I keep going on hard problems until they're solved." },
      { title: "Self-learning", note: "I taught myself NLP & LLMs beyond the syllabus." },
      { title: "Problem framing", note: "I start from the user: a farmer, a commuter, a student." },
      { title: "Teamwork", note: "I've built multi-role platforms with classmates." },
      { title: "Ownership", note: "I take projects from idea to a working product." },
    ],
  },

  projects: [
    {
      name: "Croporia",
      kicker: "AI for agriculture",
      status: "Ready",
      problem:
        "Someone new to farming, with no family background in it, has nowhere simple to learn how to farm well.",
      built:
        "A web platform where AI guides farmers, from someone starting out to someone experienced, through modern, tech-assisted farming.",
      features: [
        "Scan a leaf or fruit and get the likely disease",
        "RAG assistant built on Wikipedia data about crops, fruits & vegetables",
        "Monthly expense dashboard broken down by category, with clear explanations",
      ],
      tech: ["Python", "RAG", "LLMs", "Computer vision", "Web dashboard"],
      link: "",
    },
    {
      name: "Air Pollution Intelligence: Andhra Pradesh",
      kicker: "Final-year thesis & research",
      status: "In research",
      problem:
        "Air quality data has gaps between stations, and nobody knows what tomorrow will look like or which route is cleaner.",
      built:
        "A system that fills in pollution levels between monitoring stations, forecasts them ahead, and suggests routes with cleaner air.",
      features: [
        "Spatial interpolation across Andhra Pradesh",
        "Pollution forecasting",
        "Pollution-aware route planning",
      ],
      tech: ["Python", "Machine learning", "Forecasting", "Geospatial data"],
      link: "",
    },
    {
      name: "Campus Web Platform",
      kicker: "For the whole campus",
      status: "Layout live · data archived",
      problem:
        "Students, faculty, admins, food vendors and placement updates were scattered across different channels.",
      built:
        "One campus-wide website with role-based access, where each role sees its own pages and tools.",
      features: [
        "Separate views for Admin, Faculty and Students",
        "Pages for on-campus food vendors to reach students",
        "Latest placement drives in one place",
      ],
      tech: ["HTML", "CSS", "JavaScript", "Role-based access"],
      link: "",
    },
  ],

  // ── STEP 1 · Section 3: MY FUTURE GOAL ────────────────────
  goal: {
    headline: "Become an AI Engineer who ships LLM systems that matter.",
    summary:
      "I want a technical AI engineering role where I work on large language models: fine-tuning them, connecting them to real data with RAG, and turning them into products that ordinary people can use. My projects in farming and air quality show the kind of problems I want to solve.",
    roles: ["AI Engineer", "LLM / Fine-tuning Engineer", "NLP / ML Engineer", "Applied AI Engineer"],
    roadmap: [
      {
        when: "Now: 2026–27",
        what: "Finish my air-pollution thesis, complete Samsung Innovation Campus, and graduate from IIITDM Kurnool in 2027.",
      },
      {
        when: "Next: 1–2 years",
        what: "Join a team as an AI Engineer. Fine-tune and deploy LLMs in production and learn how real AI systems are built and scaled.",
      },
      {
        when: "Later: 3–5 years",
        what: "Own AI features end to end and work closer to the frontier: model adaptation, evaluation and making LLMs reliable.",
      },
    ],
    lookingFor:
      "Open to AI engineering roles starting 2027. If you're hiring, come say hi in the chat room.",
  },

  // ── "NOW" page (what I'm doing these days) ────────────────
  now: {
    updated: "December 2026",
    items: [
      "Final year at IIITDM Kurnool, working on my air-pollution forecasting & routing thesis.",
      "Learning generative AI with Samsung Innovation Campus.",
      "Polishing Croporia and going deeper on LLM fine-tuning.",
      "Getting to the gym, and cooking something new on weekends.",
    ],
  },
};
