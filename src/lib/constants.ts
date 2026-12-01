// Portfolio constants

export const SITE_CONFIG = {
  name: "Anish Sharma",
  title: "Full-Stack Software Engineer",
  description:
    "Full-Stack Software Engineer building multi-tenant Hospital EMR systems across React.js, Python/Django, PostgreSQL, and Flutter — supported by Claude Code, Antigravity, MCP servers, and Graphify.",
  email: "anishsharma.tech@gmail.com",
  location: "Kolkata, India",
  github: "https://github.com/Anish2905",
  linkedin: "https://www.linkedin.com/in/anishsharma-tech/",
  instagram: "https://www.instagram.com/anish.log",
  resume:
    "https://docs.google.com/document/d/1y-vVTbhrMFi1CRQsl0OJP4W-8f1rrMPyA-VGxVoU2hU/preview",
} as const;

export const NAV_LINKS = [
  { href: "#ai-workflow", label: "AI Craft", num: "01" },
  { href: "#skills", label: "Stack", num: "02" },
  { href: "#experience", label: "Experience", num: "03" },
  { href: "#projects", label: "Projects", num: "04" },
  { href: "#contact", label: "Contact", num: "05" },
] as const;

export interface AiPillar {
  id: string;
  num: string;
  title: string;
  tagline: string;
  headlineMetric: string;
  headlineLabel: string;
  description: string;
  workflow: readonly string[];
  tags: readonly string[];
}

export const AI_WORKFLOW_DATA: readonly AiPillar[] = [
  {
    id: "harnesses",
    num: "01",
    title: "Multi-Agent Coding",
    tagline: "Claude Code · Antigravity CLI · OpenAI Codex",
    headlineMetric: "Agentic Coding",
    headlineLabel: "Structured specs · Parallel delivery · Verified code",
    description:
      "Use Claude Code, Google Antigravity CLI, and OpenAI Codex as coordinated engineering partners across React, Django, PostgreSQL, and Flutter codebases.",
    workflow: [
      "Parallel full-stack feature delivery with isolated branches and Git worktrees",
      "Spec-first planning, disciplined context management, and automated review loops",
    ],
    tags: ["Claude Code", "Antigravity CLI", "OpenAI Codex", "Git Worktrees"],
  },
  {
    id: "graphify",
    num: "02",
    title: "Graphify AST Graphs",
    tagline: "Codebase knowledge graphs over raw repo grepping",
    headlineMetric: "Graphify AST",
    headlineLabel: "Dependency mapping across large enterprise repos",
    description:
      "Index multi-thousand-file frontend and backend repositories into queryable AST knowledge graphs so coding agents retrieve exact module context efficiently.",
    workflow: [
      "Mapped frontend and backend EMR architectures into structured community graphs",
      "Instant impact tracing with zero-token incremental AST graph updates",
    ],
    tags: ["Graphify", "AST Knowledge Graphs", "Low-Token Context"],
  },
  {
    id: "skills",
    num: "03",
    title: "Agent Skills & Guardrails",
    tagline: "Custom SKILL.md workflows · CLAUDE.md · AGENTS.md",
    headlineMetric: "Skills & Memory",
    headlineLabel: "Repeatable playbooks & repository rules",
    description:
      "Build and apply reusable SKILL.md modules alongside project instruction files so agents consistently follow test, concurrency, and UI architecture standards.",
    workflow: [
      "Composable workflows for specification interrogation, TDD, and debugging",
      "Repository-level guardrails encoding locking patterns and framework rules",
    ],
    tags: ["SKILL.md", "CLAUDE.md", "AGENTS.md", "TDD Harnesses"],
  },
  {
    id: "mcp",
    num: "04",
    title: "MCP Servers & Browser QA",
    tagline: "Model Context Protocol · External Tooling",
    headlineMetric: "Live MCPs",
    headlineLabel: "Direct links from specs & UI mocks to verification",
    description:
      "Connect LLM agents directly to external systems via MCP—bridging project management, rapid UI prototyping, and automated headless browser checks.",
    workflow: [
      "External tool integrations for issue specs (Atlassian) and UI prototyping (Lovable)",
      "Playwright verification checking runtime errors, overflow, and rendered UI",
    ],
    tags: ["MCP Protocol", "Atlassian", "Lovable", "Playwright QA"],
  },
] as const;

export const SKILLS_DATA = {
  frontend: [
    "React.js",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Material-UI (MUI)",
    "Tailwind CSS",
  ],
  backend: [
    "Python",
    "Django & DRF",
    "Flask & Dash",
    "FastAPI",
    "Node.js & Express",
    "REST APIs",
  ],
  database: [
    "PostgreSQL (JSONB)",
    "Multi-Tenant SQL",
    "SQLite",
    "MongoDB",
  ],
  devops_cloud: [
    "Docker",
    "Jenkins CI/CD",
    "SonarQube & Semgrep",
    "Trivy",
    "Linux",
    "Git & CodeCommit",
  ],
  tools: [
    "Flutter & Dart",
    "Jest",
    "Django unittest",
    "Playwright",
    "Postman",
  ],
  ai_tooling: [
    "Claude Code",
    "Antigravity CLI",
    "OpenAI Codex",
    "Graphify AST",
    "MCP Servers",
    "SKILL.md Harnesses",
  ],
} as const;

export const EXPERIENCE_DATA = [
  {
    title: "Software Developer",
    company: "HLTHTek Optimus Private Limited",
    location: "Kolkata, India (Remote)",
    period: "Oct 2026 - Present",
    highlights: [
      "Built the opt-in Maternal & Child Health (MCH) module across React.js, Django, and PostgreSQL — covering statutory Form 1/3 birth PDFs, newborn cot rooming-in, and a UIP/IAP-ACVIP vaccination schedule engine with deadlock-safe locking.",
      "Implemented versioned chemotherapy regimens, safety-capped dosing validation, immutable PostgreSQL JSONB order snapshots, and cross-platform Flutter/Dart adherence workflows (My Medicines & My Treatment).",
      "Engineered OPD/IPD Procedure Unit pool workflows using select_for_update() tenant row locks and idempotent billing reconciliation, alongside Flask/Dash MIS Sales reports and Dockerized telemetry tooling.",
    ],
  },
  {
    title: "Software Developer Intern",
    company: "HLTHTek Optimus Private Limited",
    location: "Kolkata, India (Remote)",
    period: "May 2026 - Oct 2026",
    highlights: [
      "Built the 4-stage IPD discharge workflow, Nursing Caregiver Hub (ward-scoped rosters, staffing-ratio alerts, SBAR handovers, TPR vitals charts), and a custom Tiptap clinical editor with paginated pdfmake PDF export.",
      "Delivered Emergency (triage, Aadhaar/ABHA registration, MCCD death certification), Operation Theatre (PAC queue, WHO checklists, consignment implants), and Day Care Dialysis across 35+ PostgreSQL scripts and DRF endpoints.",
      "Built Flask + Plotly Dash analytics (Discharge TAT, ABDM M1) and a containerized Jenkins CI/CD & DevSecOps pipeline (SonarQube, Semgrep, Gitleaks, Trivy, Jest) with bundle-environment guards.",
    ],
  },
  {
    title: "Process Associate",
    company: "Sun Knowledge Services Inc.",
    location: "Kolkata, India",
    period: "Mar 2025 - Oct 2025",
    highlights: [
      "Validated, standardized, and audited large-scale US healthcare Revenue Cycle Management (RCM) datasets using SQL.",
      "Built operational tracking dashboards to surface bottlenecks and improve facility reporting reliability.",
    ],
  },
  {
    title: "Junior Researcher (Intern)",
    company: "Indian Political Action Committee (I-PAC)",
    location: "Kolkata, India",
    period: "May 2023 - Jul 2023",
    highlights: [
      "Conducted quantitative and qualitative dataset analysis, literature validation, and policy research briefs for senior stakeholders.",
    ],
  },
] as const;

export const HONORS_DATA = [
  {
    title: "Phase 2 Shortlist (Top 150 Teams) — Health-a-thon 2026",
    issuer: "Koita Foundation & IIT Bombay KCDH (with NCG)",
    period: "Sep 2026 - Nov 2026",
    summary:
      "Served as Technical Lead in a 5-member clinical-engineering team alongside an oncology specialist to build HTLIFE (Connected Care Companion) under the Cancer Continuity of Care track.",
  },
  {
    title: "Official Delegate — World Cube Association (WCA)",
    issuer: "World Cube Association",
    period: "May 2020 - Jan 2023",
    summary:
      "Regulated international speedcubing competitions, audited official competitor results in the WCA database, and enforced global rule compliance.",
  },
] as const;

export const EDUCATION_DATA = {
  degree: "B.Tech in Computer Science & Engineering (AIML)",
  university: "University of Engineering & Management, Kolkata",
  graduated: "July 2026",
  gpa: "7.59",
} as const;

export const CERTIFICATIONS = [
  "Google Cybersecurity Professional Certificate",
  "Harness Certified Code Repository Developer",
  "Databricks Fundamentals Accreditation",
  "Generative AI Fundamentals Accreditation",
] as const;

export type ProjectCategory = "all" | "healthcare-ai" | "web-systems";

export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  tags: readonly string[];
  github: string | null;
  external: string | null;
  featured: boolean;
  date: string;
  badge?: string;
  statusNote?: string;
  category: Exclude<ProjectCategory, "all">;
}

export const PROJECTS_DATA: readonly ProjectItem[] = [
  {
    id: 1,
    title: "HTLIFE — Connected Care Companion",
    description:
      "Built as Technical Lead for a Health-a-thon 2026 Phase 2 (Top 150) team with a clinical oncology partner. Connected patient follow-up in Flutter & React to our hospital EMR (Django/PostgreSQL) with versioned chemo cycles, safety-capped dosing, offline adherence logging, and escalation alerts.",
    tags: ["Flutter", "React.js", "Django", "PostgreSQL", "Health-a-thon '26"],
    github: null,
    external: null,
    featured: true,
    date: "Sep - Nov 2026",
    badge: "Health-a-thon '26 · Top 150",
    statusNote: "Clinical Pilot · Private EMR Repo",
    category: "healthcare-ai",
  },
  {
    id: 2,
    title: "Sochi — Conversational Card Game PWA",
    description:
      "Zero-install browser Progressive Web App built for real-time social play at gatherings—featuring Truth or Dare, Never Have I Ever, and Most Likely To decks with instant offline-ready gameplay and no signup friction.",
    tags: ["PWA", "React", "Offline-First", "Mobile Web"],
    github: null,
    external: "https://sochi.pompano-catla.ts.net/",
    featured: true,
    date: "2026",
    badge: "PWA · Zero-Install Web",
    statusNote: "Self-Hosted PWA · Offline-Ready",
    category: "web-systems",
  },
  {
    id: 3,
    title: "CodeRAG",
    description:
      "AI-powered codebase search engine using hybrid Retrieval-Augmented Generation (dense embeddings + BM25 + RRF fusion). Features AST-based chunking, ChromaDB vector indexing, citation enforcement, and hallucination guards.",
    tags: ["Python", "FastAPI", "ChromaDB", "Ollama", "Docker"],
    github: "https://github.com/Anish2905/CodeRAG",
    external: null,
    featured: true,
    date: "Dec 2025",
    category: "healthcare-ai",
  },
  {
    id: 4,
    title: "CareerFlow",
    description:
      "Full-stack job application tracker designed with an offline-first architecture. Utilizes IndexedDB for responsive local storage, Turso cloud sync for durability, and JWT/bcrypt authentication.",
    tags: ["Express.js", "JavaScript", "IndexedDB", "Turso", "JWT"],
    github: "https://github.com/Anish2905/CAREERFLOW",
    external: "https://job-tracker-gamma-liard.vercel.app",
    featured: true,
    date: "Dec 2025",
    category: "web-systems",
  },
  {
    id: 5,
    title: "Nebula Player",
    description:
      "Netflix-style local media streaming application built with React, Express, and FFmpeg. Implements on-the-fly transcoding, dynamic metadata rendering via TMDB API, and stateful playback resume.",
    tags: ["React", "Express.js", "FFmpeg", "TMDB API", "TypeScript"],
    github: "https://github.com/Anish2905/Nebula-Player",
    external: null,
    featured: true,
    date: "Oct 2025",
    category: "web-systems",
  },
  {
    id: 6,
    title: "PCOSVision",
    description:
      "Deep learning CNN classifier engineered to detect PCOS indicators from ovarian ultrasound imagery using TensorFlow and Keras, evaluated with ROC-AUC curves, early stopping, and checkpointing.",
    tags: ["Python", "TensorFlow", "CNN", "OpenCV", "Medical AI"],
    github: "https://github.com/Anish2905/PCOSVision",
    external: null,
    featured: true,
    date: "Mar 2025",
    category: "healthcare-ai",
  },
];

export const TERMINAL_COMMANDS: Record<string, string> = {
  whoami: `
  +--------------------------------------------------------+
  |                     ANISH SHARMA                       |
  |              Full-Stack Software Engineer              |
  +--------------------------------------------------------+

  [EDU]  B.Tech CSE (AIML) @ UEM Kolkata (July 2026 · DGPA 7.59)
  [ROLE] Software Developer @ HLTHTek Optimus Private Limited
  [AI]   Claude Code · Antigravity · Graphify · MCP
  [LOC]  Kolkata, West Bengal, India

  Building multi-tenant clinical EMR systems, analytics tools,
  and patient companion apps across React, Django, PostgreSQL,
  Flask, and Flutter with AI-native agent harnesses.
`,
  help: `
  +--------------------------------------------------------+
  |                  AVAILABLE COMMANDS                    |
  +--------------------------------------------------------+

    whoami     ->  Personal intro & current focus
    ai         ->  Claude Code, Antigravity, MCP & Skills setup
    graphify   ->  AST codebase intelligence & dependency mapping
    skills     ->  Technical stack & verification status
    exp        ->  Work history (HLTHTek, Sunknowledge, I-PAC)
    projects   ->  HTLIFE, Sochi PWA, CodeRAG, CareerFlow & more
    honors     ->  Health-a-thon '26 Top 150 & WCA Delegate
    certs      ->  Certifications & education
    status     ->  Current role & availability
    socials    ->  GitHub, LinkedIn & email
    contact    ->  Direct contact info
    clear      ->  Clear shell output
`,
  ai: `
  +--------------------------------------------------------+
  |               AI-NATIVE ENGINEERING STACK              |
  +--------------------------------------------------------+

  AGENTS   :: Claude Code, Google Antigravity CLI & OpenAI Codex
  MCP      :: Model Context Protocol (Atlassian, Lovable, Playwright)
  GRAPHS   :: Graphify AST knowledge graphs across multi-repo EMR
  SKILLS   :: Composable SKILL.md workflows, CLAUDE.md & AGENTS.md
`,
  graphify: `
  +--------------------------------------------------------+
  |            GRAPHIFY AST CODEBASE INTELLIGENCE          |
  +--------------------------------------------------------+

  Index multi-thousand-file frontend & backend codebases into
  queryable AST knowledge graphs — enabling scoped dependency
  tracing and zero-token incremental structural updates.
`,
  skills: `
  +--------------------------------------------------------+
  |                   TECHNICAL TOOLKIT                    |
  +--------------------------------------------------------+

  AI & AGENT HARNESSES
  |- Claude Code / Antigravity / Codex
  '- Graphify AST / MCP Servers / SKILL.md Workflows

  FRONTEND & MOBILE
  |- React.js & MUI    [##############----]  Production
  |- Next.js & TS      [############------]  Proficient
  '- Flutter & Dart    [##########--------]  Production

  BACKEND & DATA
  |- Python & Django   [##############----]  Production
  |- Flask & Dash      [############------]  Production
  '- PostgreSQL/JSONB  [#############-----]  Production
`,
  exp: `
  +--------------------------------------------------------+
  |                    WORK EXPERIENCE                     |
  +--------------------------------------------------------+

  [01] SOFTWARE DEVELOPER (Full-time)
       HLTHTek Optimus Private Limited (Oct 2026 - Present)
       * MCH (Form 1/3 PDFs, vaccination engine) & Chemo/Flutter adherence
       * Procedure Unit row-locking, MIS Sales Reports & telemetry dashboard

  [02] SOFTWARE DEVELOPER INTERN
       HLTHTek Optimus Private Limited (May 2026 - Oct 2026)
       * IPD 4-stage discharge, Caregiver Hub, ED, OT & Dialysis modules
       * Flask/Dash TAT & ABDM analytics + Jenkins/Docker/SAST CI pipeline

  [03] PROCESS ASSOCIATE
       Sun Knowledge Services Inc. (Mar 2025 - Oct 2025)
       * SQL auditing & standardization for US healthcare RCM datasets
`,
  projects: `
  +--------------------------------------------------------+
  |                   FEATURED PROJECTS                    |
  +--------------------------------------------------------+

  [01] HTLIFE -- CONNECTED CARE COMPANION (Health-a-thon '26 Top 150)
       Oncology follow-up & adherence loop linked with HTMATE EMR
       Flutter | React.js | Django | PostgreSQL

  [02] SOCHI -- CONVERSATIONAL CARD GAME PWA
       Zero-install offline browser card game for social gatherings
       PWA | React | Offline-First

  [03] CODERAG
       Hybrid RAG codebase search engine (Dense + BM25 + RRF)
       Python | FastAPI | ChromaDB | Ollama | Docker

  [04] CAREERFLOW
       Offline-first job application tracker with cloud sync
       Express.js | IndexedDB | Turso | JWT

  [05] NEBULA PLAYER
       FFmpeg local streaming platform with TMDB metadata
       React | Express.js | FFmpeg | TMDB API | TypeScript

  [06] PCOSVISION
       TensorFlow ultrasound CNN evaluated via ROC-AUC curves
       Python | TensorFlow | CNN | OpenCV
`,
  honors: `
  +--------------------------------------------------------+
  |                 HONORS & LEADERSHIP                    |
  +--------------------------------------------------------+

  [AWARD] Health-a-thon 2026 (Koita Foundation & IIT Bombay KCDH)
          Phase 2 Shortlist -- Top 150 Teams (Sep - Nov 2026)
          Served as Technical Lead (Cancer Track) building HTLIFE
          alongside a clinical oncology partner.

  [ROLE]  World Cube Association (WCA) -- Official Delegate
          May 2020 - Jan 2023 | Regulated official competitions & results.
`,
  certs: `
  +--------------------------------------------------------+
  |                     CREDENTIALS                        |
  +--------------------------------------------------------+

  * Google Cybersecurity Professional Certificate
  * Harness Certified Code Repository Developer
  * Databricks Fundamentals Accreditation
  * Generative AI Fundamentals Accreditation

  [DEGREE] B.Tech Computer Science & Engineering (AIML)
           University of Engineering & Management, Kolkata
           Graduated: July 2026 | DGPA: 7.59
`,
  status: `
  +--------------------------------------------------------+
  |                  AVAILABILITY STATUS                   |
  +--------------------------------------------------------+

  ROLE   :: Software Developer at HLTHTek Optimus
  FOCUS  :: Multi-tenant Hospital EMR systems, concurrency-safe
            Django/PostgreSQL APIs & AI-native dev workflows.
  OPEN   :: Full-stack engineering roles & high-impact builds.
`,
  socials: `
  +--------------------------------------------------------+
  |                     FIND ME ONLINE                     |
  +--------------------------------------------------------+

  GitHub    :: https://github.com/Anish2905
  LinkedIn  :: https://www.linkedin.com/in/anishsharma-tech/
  Instagram :: https://instagram.com/anish.log
  Email     :: anishsharma.tech@gmail.com
`,
  contact: `
  +--------------------------------------------------------+
  |                     GET IN TOUCH                       |
  +--------------------------------------------------------+

  Email    :: anishsharma.tech@gmail.com
  GitHub   :: https://github.com/Anish2905
  LinkedIn :: https://www.linkedin.com/in/anishsharma-tech/

  Press Esc or click outside to return to the page.
`,
};

export const HTLIFE_CASE_STUDY = {
  title: "HTLIFE — Connected Care Companion",
  subtitle: "Health-a-thon 2026 · Phase 2 Shortlist (Top 150 Teams)",
  track: "Cancer Continuity of Care · Koita Foundation & IIT Bombay KCDH (with NCG)",
  role: "Technical Lead (5-member clinical-engineering team + clinical oncology partner)",
  problem:
    "Outpatient oncology cycles often break between hospital prescription visits and home follow-up, risking missed doses and delayed toxicity reporting.",
  architecture: [
    "Hospital prescribing & regimen versioning in HTMATE EMR (React.js, Django DRF, PostgreSQL) synced to a Flutter/Dart patient companion.",
    "Invite-code patient onboarding binding outpatient mobile sessions cleanly to clinical episode records.",
    "Safety-capped dose validation & immutable PostgreSQL JSONB order snapshots per cycle.",
    "Offline medication adherence logging with queued retry sync, scheduled reminders, and clinician escalation monitoring.",
  ],
} as const;

export const SOCIAL_LINKS = [
  { name: "GitHub", url: "https://github.com/Anish2905", icon: "github" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/anishsharma-tech/", icon: "linkedin" },
  { name: "Instagram", url: "https://www.instagram.com/anish.log", icon: "instagram" },
  { name: "Email", url: "mailto:anishsharma.tech@gmail.com", icon: "email" },
] as const;
