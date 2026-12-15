/* ============================================================
   content.js: everything you can edit without touching code.
   If you add a field later and leave it as "TODO: ...", the site
   treats it as missing and hides that element instead of showing
   the marker. Nothing is currently left as a placeholder.
   ============================================================ */

window.SITE = {
  name: "Youssef Gamal",
  fullName: "Youssef Gamal Mowafy",
  role: "AI Engineer",
  eyebrow: "AI Engineer",

  // Shown nowhere if left empty.
  status: "Open to AI & ML roles", // TODO: confirm this line, or delete it

  lede:
    "I build machine learning systems end to end: the data work, the model, and the app that puts it in front of a real person. Computer science student at Menoufia University, ex-intern at TREND Egypt, founder of NeuralSoft.",

  quick: [
    { label: "Based in", value: "Qena, Egypt" },
    { label: "Studying", value: "BSc Computer Science, 2024–2028" },
    { label: "Focus", value: "ML systems · LLM apps" }
  ],

  about: {
    heading: "Machine learning, *shipped*.",
    paragraphs: [
      "I'm Youssef, a computer science student at Menoufia University and an AI engineer in the making. I like the part of machine learning that most people skip: cleaning the data until it stops lying, choosing a threshold that matches the cost of being wrong, and then wrapping the model in an API someone can actually call.",
      "My main project predicts telecom customer churn end to end: 7,043 customers, six model families compared, a tuned Random Forest behind a FastAPI service, containerised with Docker, and a Llama-powered assistant that turns a churn score into a retention offer. Before that I worked on EnterpriseAI, an LLM application with retrieval-augmented generation in a multi-service system.",
      "Outside of that I run NeuralSoft, an Arabic tech channel that explains security and AI to people who are not developers, and I help students around me get through programming basics. Right now I am going deeper into deep learning with TensorFlow."
    ],
    facts: [
      { label: "Education", value: "BSc Computer Science, Menoufia University · 2024–2028 (expected)" },
      { label: "Focus", value: "Machine learning engineering, LLM applications, backend & deployment" },
      { label: "Languages", value: "Arabic (native) · English (B2)" },
      { label: "Learning now", value: "TensorFlow / Keras, deep learning fundamentals" },
      { label: "Open to", value: "AI / ML internships and junior engineering work" } // TODO: confirm
    ]
  },

  lab: {
    heading: "Train a network *here*.",
    note:
      "Hand-written in about 120 lines of vanilla JS: forward pass, backprop, Adam, cross-entropy. No libraries, no network calls, no tracking."
  },

  projects: [
    {
      id: "telco",
      index: "01",
      title: "Telco Churn AI",
      year: "2026",
      kind: "Solo · end-to-end ML system",
      summary:
        "A churn prediction system that goes all the way to a product: real-time and bulk-CSV scoring, a prediction history log, and an LLM that turns a risk score into a retention offer a support agent could send.",
      metrics: [
        { label: "ROC-AUC", value: "0.845" },
        { label: "Recall", value: "0.77" },
        { label: "F1", value: "0.63" }
      ],
      pipeline: [
        "7,043 customers · leakage removed",
        "3 engineered domain features",
        "6 model families compared",
        "RandomizedSearchCV · 5-fold CV",
        "FastAPI + SQLite history",
        "Docker · Groq Llama 3.3 70B"
      ],
      stack: ["Python", "scikit-learn", "Pandas", "FastAPI", "SQLite", "Docker", "Groq API"],
      links: [
        { label: "Repository", href: "https://github.com/Youssefgamal527/Telco-Churn-AI" },
        { label: "Live demo", href: "https://rawdaelsayed123-telco-churn-ai-project.hf.space/" }
      ]
    },
    {
      id: "enterprise",
      index: "02",
      title: "EnterpriseAI",
      year: "2026",
      kind: "Team project · AI service integration",
      summary:
        "An LLM application built into a full-stack, containerised multi-service system. Retrieval-augmented generation supplies the context; my part was the AI service layer, Python and FastAPI talking to the rest of the stack.",
      metrics: [],
      pipeline: ["RAG retrieval layer", "LLM answer generation", "FastAPI AI service", "Docker compose stack"],
      stack: ["Python", "FastAPI", "RAG", "LLMs", "Docker"],
      links: [{ label: "Repository", href: "https://github.com/AeshaEmad/EnterpriseAi" }]
    }
  ],

  track: [
    {
      period: "Jul – Oct 2026",
      role: "AI Engineer Intern",
      org: "TREND Egypt for Systems",
      place: "Remote",
      detail:
        "Worked on EnterpriseAI, an LLM application built on retrieval-augmented generation, wiring the AI service into a multi-service system with Python and FastAPI."
    },
    {
      period: "Mar – May 2026",
      role: "Machine Learning for Data Analysis",
      org: "National Telecommunication Institute (NTI)",
      place: "Training",
      detail:
        "Supervised and unsupervised learning, data preprocessing, model training and evaluation, plus deep learning fundamentals."
    },
    {
      period: "Apr 2025 – now",
      role: "Founder & community lead",
      org: "Answer Quickly",
      place: "Menoufia University",
      detail:
        "Founded a student learning community: study materials, revision sessions, academic teams, and volunteers who keep it running."
    },
    {
      period: "2026 – now",
      role: "Founder",
      org: "NeuralSoft",
      place: "Arabic tech channel",
      detail:
        "Faceless explainer videos on security and AI: scripting, visuals and the whole production pipeline, made for an audience that is not developers."
    },
    {
      period: "Ongoing",
      role: "Developer",
      org: "FCI StudyHub Bot",
      place: "Telegram",
      detail:
        "A Telegram bot that organises study material for first- and second-year students, still expanding to more academic levels."
    }
  ],

  stack: [
    { group: "Languages", items: ["Python", "C++", "Java", "SQL"] },
    { group: "Machine learning", items: ["scikit-learn", "XGBoost", "Feature engineering", "Model evaluation", "GridSearchCV", "RandomizedSearchCV"] },
    { group: "Deep learning", items: ["TensorFlow", "Keras"] },
    { group: "Generative AI", items: ["LLM integration", "RAG", "Groq · Llama", "Prompt design"] },
    { group: "Backend & deploy", items: ["FastAPI", "REST APIs", "Docker", "SQLite", "SQLAlchemy", "Linux"] },
    { group: "Data", items: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "Plotly", "EDA"] },
    { group: "Tools", items: ["Git", "GitHub", "GitHub Actions", "Jupyter", "Colab", "Power BI", "Excel"] }
  ],

  studio: {
    label: "Side project",
    title: "NeuralSoft",
    text:
      "A small Arabic channel I run: short, faceless explainers on digital security and AI, built to make technical ideas land for people outside the field.",
    links: [
      { label: "YouTube", href: "https://www.youtube.com/@NeuralSoft-v6d" },
      { label: "TikTok", href: "https://www.tiktok.com/@neural.soft" },
      { label: "Instagram", href: "https://www.instagram.com/neuralsoft.eg/" }
    ]
  },

  contact: {
    heading: "Let's build something that *learns*.",
    lede: "I'm looking for a team where I can work on real models and real users. If you have an AI or ML problem worth solving, my inbox is open.",
    email: "youssefgamalmowafy@gmail.com",
    resume: "assets/youssef-cv.pdf",
    socials: [
      { label: "GitHub", href: "https://github.com/Youssefgamal527", handle: "Youssefgamal527" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/youssef-gamal-mowafy/", handle: "youssef-gamal-mowafy" }
    ]
  }
};
