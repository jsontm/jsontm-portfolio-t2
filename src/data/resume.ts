export type CompanyId = "google" | "amazon" | "honeywell";

export type CompanyFilterId = "all" | CompanyId;

export interface SocialLink {
  readonly id: "linkedin" | "github" | "chrome";
  readonly label: string;
  readonly shortLabel: string;
  readonly handle: string;
  readonly url: string;
  readonly description: string;
}

export interface CareerHighlight {
  readonly id: string;
  readonly metric: string;
  readonly label: string;
  readonly detail: string;
}

export interface RoleEntry {
  readonly id: string;
  readonly title: string;
  readonly organization: string;
  readonly period: string;
  readonly duration?: string;
  readonly summary: string;
}

export interface CompanyExperience {
  readonly id: CompanyId;
  readonly company: string;
  readonly location: string;
  readonly period: string;
  readonly totalDuration: string;
  readonly roles: ReadonlyArray<RoleEntry>;
}

export interface FeaturedPublication {
  readonly title: string;
  readonly publisher: string;
  readonly date: string;
  readonly url: string;
  readonly authorProfileUrl: string;
  readonly summary: string;
  readonly topics: ReadonlyArray<string>;
}

export interface InteractiveShowcaseControl {
  readonly label: string;
  readonly keys: string;
}

export interface InteractiveShowcase {
  readonly id: string;
  readonly badge: string;
  readonly stackLabel: string;
  readonly title: string;
  readonly repoUrl: string;
  readonly liveUrl: string;
  readonly summary: string;
  readonly topics: ReadonlyArray<string>;
  readonly controls: ReadonlyArray<InteractiveShowcaseControl>;
  readonly mobileControls?: ReadonlyArray<InteractiveShowcaseControl>;
}

export interface RepositoryItem {
  readonly name: string;
  readonly language: "Python" | "Rust" | "C++";
  readonly url: string;
  readonly description: string;
}

export interface EducationEntry {
  readonly id: string;
  readonly institution: string;
  readonly credential: string;
  readonly period: string;
}

export interface LanguageEntry {
  readonly name: string;
  readonly proficiency: string;
}

export interface HonorEntry {
  readonly title: string;
  readonly issuer: string;
}

export interface ResumeData {
  readonly siteUrl: string;
  readonly profile: {
    readonly name: string;
    readonly monogram: string;
    readonly headline: string;
    readonly currentCompany: string;
    readonly currentOrg: string;
    readonly location: string;
    readonly summary: string;
  };
  readonly links: ReadonlyArray<SocialLink>;
  readonly highlights: ReadonlyArray<CareerHighlight>;
  readonly experience: ReadonlyArray<CompanyExperience>;
  readonly featuredPublication: FeaturedPublication;
  readonly interactiveShowcase: InteractiveShowcase;
  readonly portfolioRiskShowcase: InteractiveShowcase;
  readonly repositories: ReadonlyArray<RepositoryItem>;
  readonly education: ReadonlyArray<EducationEntry>;
  readonly engineeringDomains: ReadonlyArray<string>;
  readonly topSkills: ReadonlyArray<string>;
  readonly certifications: ReadonlyArray<string>;
  readonly languages: ReadonlyArray<LanguageEntry>;
  readonly honors: ReadonlyArray<HonorEntry>;
}

export const RESUME: ResumeData = {
  siteUrl: "https://jasonmichelson.me",
  profile: {
    name: "Jason Michelson",
    monogram: "JM",
    headline: "Senior Software Engineer at Google (Search Platforms)",
    currentCompany: "Google",
    currentOrg: "Search Platforms",
    location: "Phoenix, Arizona",
    summary:
      "Software and systems engineer with experience across low-level software architecture, machine learning, web development, embedded electronics, computer-controlled systems, and mathematics.",
  },
  links: [
    {
      id: "linkedin",
      label: "LinkedIn",
      shortLabel: "LinkedIn",
      handle: "linkedin.com/in/jasonmichelson",
      url: "https://www.linkedin.com/in/jasonmichelson/",
      description: "Career history, endorsements, and professional messages.",
    },
    {
      id: "github",
      label: "GitHub",
      shortLabel: "GitHub",
      handle: "github.com/jsontm",
      url: "https://github.com/jsontm",
      description:
        "Public systems, machine learning, Rust, and C++ engineering repositories.",
    },
    {
      id: "chrome",
      label: "Chrome for Developers",
      shortLabel: "Chrome Dev",
      handle: "developer.chrome.com/authors/jason-michelson",
      url: "https://developer.chrome.com/authors/jason-michelson",
      description: "Published technical case studies and web platform writing.",
    },
  ],
  highlights: [
    {
      id: "current-role",
      metric: "Google",
      label: "Search Platforms",
      detail: "Senior Software Engineer · 4 yrs 10 mos across Search & SearchX",
    },
    {
      id: "scale",
      metric: "Amazon",
      label: "ML & Distributed Systems",
      detail: "ML Engineer II & SDE I–II · Petabyte-scale seller analytics",
    },
    {
      id: "hardware",
      metric: "Honeywell",
      label: "Avionics Hardware",
      detail: "Design Authority for NIM & ADF aerospace product lines",
    },
    {
      id: "education",
      metric: "3 Credentials",
      label: "Stanford · ASU · Stony Brook",
      detail: "Stanford GSB LEAD · ME Software Eng · BE Electrical Eng",
    },
  ],
  experience: [
    {
      id: "google",
      company: "Google",
      location: "Chandler, Arizona",
      period: "Feb 2022 – Present",
      totalDuration: "4 yrs 10 mos",
      roles: [
        {
          id: "google-sse",
          title: "Senior Software Engineer",
          organization: "Search Platforms",
          period: "Apr 2024 – Present",
          duration: "2 yrs 8 mos",
          summary:
            "Building the infrastructure, content, and platforms required to launch the next major innovations in Google Search, while maintaining and scaling core infrastructure for long-term sustainability.",
        },
        {
          id: "google-swe3",
          title: "Software Engineer III",
          organization: "Google SearchX",
          period: "Feb 2022 – Apr 2024",
          duration: "2 yrs 3 mos",
          summary:
            "Engineered core web and platform improvements within Google SearchX, advancing performance, architecture, and user experience across Google Search.",
        },
      ],
    },
    {
      id: "amazon",
      company: "Amazon",
      location: "Tempe, Arizona",
      period: "Feb 2019 – Feb 2022",
      totalDuration: "3 yrs 1 mo",
      roles: [
        {
          id: "amazon-mle2",
          title: "Machine Learning Engineer II",
          organization: "Brand Data & Science",
          period: "May 2021 – Feb 2022",
          duration: "10 mos",
          summary:
            "Developed petabyte-scale big data analytics and machine learning services powering insights for hundreds of thousands of Amazon sellers and vendors.",
        },
        {
          id: "amazon-sde2",
          title: "Software Development Engineer II",
          organization: "Brand Merchandise & Content",
          period: "Dec 2020 – May 2021",
          duration: "6 mos",
          summary:
            "Designed and operated reliable, scalable, high-performance backend services supporting Brand Merchandise & Content.",
        },
        {
          id: "amazon-sde1",
          title: "Software Development Engineer I",
          organization: "Marketplace Recruitment & Development",
          period: "Feb 2019 – Dec 2020",
          duration: "1 yr 11 mos",
          summary:
            "Built reliable, scalable, high-performance services for Marketplace Recruitment & Development.",
        },
      ],
    },
    {
      id: "honeywell",
      company: "Honeywell Aerospace",
      location: "Deer Valley, Arizona",
      period: "Dec 2017 – Feb 2019",
      totalDuration: "1 yr 3 mos",
      roles: [
        {
          id: "honeywell-hw",
          title: "Hardware Engineer",
          organization: "Communication, Navigation, & Surveillance (CNS)",
          period: "Dec 2017 – Feb 2019",
          duration: "1 yr 3 mos",
          summary:
            "Design Authority / Product Engineer for Honeywell Aerospace's Network Interface Module (NIM) and Automatic Direction Finder (ADF) avionics product lines.",
        },
      ],
    },
  ],
  featuredPublication: {
    title:
      "How Google created a connected experience for its new AI Mode using view transitions",
    publisher: "Chrome for Developers · Case Study",
    date: "August 2025",
    url: "https://developer.chrome.com/blog/google-ai-mode-view-transitions-case-study",
    authorProfileUrl: "https://developer.chrome.com/authors/jason-michelson",
    summary:
      "Bridging MPA and SPA on Google Search using cross-document View Transitions, render-blocking watchdog timers, dynamic navigation scoping, and compositor-friendly keyframe rewrites.",
    topics: [
      "Cross-Document View Transitions",
      "MPA ↔ SPA Architecture",
      "Render-Blocking Watchdogs",
      "Compositor Keyframes",
    ],
  },
  interactiveShowcase: {
    id: "hammer-bros",
    badge: "Interactive Build",
    stackLabel: "Rust · WebAssembly · Canvas2D",
    title: "HammerBros",
    repoUrl: "https://github.com/jsontm/HammerBros",
    liveUrl: "https://jsontm.github.io/HammerBros/",
    summary:
      "Two-player co-op dungeon wave-survival brawler built with a pure-Rust simulation core shared between a native ggez desktop client and a wasm-bindgen + HTML5 Canvas2D web build—featuring 10 escalating waves, directional swept-arc hammer combat, buddy-revive, and a 1P + Bot Bro mode.",
    topics: [
      "Rust",
      "WebAssembly",
      "wasm-bindgen",
      "HTML5 Canvas2D",
      "Shared Desktop + Web Core",
    ],
    controls: [
      { label: "Bro 1", keys: "WASD + Space / F" },
      { label: "Bro 2", keys: "Arrows + Enter / RShift" },
      { label: "Global", keys: "B Bot Bro · P Pause · R Replay" },
    ],
    mobileControls: [
      { label: "Move", keys: "On-screen Thumbstick" },
      { label: "Attack", keys: "SMASH Button" },
      { label: "Mode", keys: "1P + Bot Bro (Auto)" },
    ],
  },
  portfolioRiskShowcase: {
    id: "portfolio-risk-manager",
    badge: "Interactive Backtest",
    stackLabel: "Python · Online Convex Optimization · Canvas2D",
    title: "ML Portfolio Risk Manager",
    repoUrl: "https://github.com/jsontm/ml_portfolio_risk_manager",
    liveUrl: "https://jsontm.github.io/ml_portfolio_risk_manager/",
    summary:
      "Zero-dependency Online Portfolio Selection (OPS), cash-collateralized Long-Short CTA, regime-switching ML, hierarchical risk-parity, and conformal tail-risk engine comparing 31 strictly causal strategies across a 20-year (2007–2026) cross-asset ETF benchmark—including Block-RAM (NeurIPS 2025), Long-Short & Vol-Scaled TSMOM, Directional BOCPD-Schur, Contextual Softmax Meta-Learning, Dynamic & Composite-Cost LB-FTRL, Ward Online Schur, Spinu ERC, Volumetric-Barrier FTRL, and DtACI Conformal VaR/CVaR—with Embargoed Walk-Forward CV, live Newey-West HAC factor attribution, Numeraire E-Processes, e-CUSUM/e-SR changepoint detectors, CSCV PBO, and Quant Lab v4.",
    topics: [
      "Online Portfolio Selection & Block-RAM",
      "Long-Short CTA, BOCPD-Schur & Meta-ML",
      "Ward Schur, Spinu ERC & Conformal CVaR",
      "Walk-Forward CV, HAC Factors & CSCV PBO",
      "E-Processes, e-SR & Quant Lab v4",
    ],
    controls: [
      { label: "Universes", keys: "Modern ETFs (9, 2007–2026) · Multi-Regime (15) · Bull (5) · Mixed (5)" },
      { label: "Views", keys: "Return / E-Process · Drawdown · 63d Sharpe · L/S Weights & Euler · Frontier · Metrics · Quant Lab" },
      { label: "Quant Lab v4", keys: "Blend · Stress Fan (200×) · Corr / PBO & Walk-Fwd CV · Shocks · Live HAC Factors · Deep-Links" },
    ],
  },
  repositories: [
    {
      name: "ml_portfolio_risk_manager",
      language: "Python",
      url: "https://github.com/jsontm/ml_portfolio_risk_manager",
      description:
        "Zero-dependency Online Portfolio Selection, cash-collateralized Long-Short CTA, regime-switching ML, hierarchical risk-parity & conformal risk engine (31 causal strategies across 2007–2026 ETFs & equities: Block-RAM, Long-Short & Vol-Scaled TSMOM, BOCPD-Schur, Contextual Meta, Dynamic & Composite-Cost LB-FTRL, Ward Online Schur, Spinu ERC, Volumetric-Barrier FTRL, DtACI VaR/CVaR) with Embargoed Walk-Forward CV, Newey-West HAC factor attribution, Numeraire E-Processes, e-CUSUM/e-SR detectors, CSCV PBO, signed Euler risk budgets, and Quant Lab v4.",
    },
    {
      name: "meta_reinforcement_learning_aws_deep_racer",
      language: "Python",
      url: "https://github.com/jsontm/meta_reinforcement_learning_aws_deep_racer",
      description:
        "Reinforcement learning algorithms and models evaluated against AWS DeepRacer.",
    },
    {
      name: "rust_async_web_crawler",
      language: "Rust",
      url: "https://github.com/jsontm/rust_async_web_crawler",
      description:
        "Event-driven, non-blocking async web crawler built with Rust async/await and Tokio.",
    },
    {
      name: "functional_cpp",
      language: "C++",
      url: "https://github.com/jsontm/functional_cpp",
      description:
        "Functional C++, template metaprogramming (TMP), RxCpp reactive streams, and Boost.Hana.",
    },
  ],
  education: [
    {
      id: "stanford-gsb",
      institution: "Stanford University Graduate School of Business",
      credential: "Stanford LEAD Professional Certificate",
      period: "Mar 2025 – Mar 2026",
    },
    {
      id: "asu",
      institution: "Arizona State University",
      credential: "Master of Engineering (ME), Software Engineering",
      period: "Aug 2018 – Dec 2021",
    },
    {
      id: "stony-brook",
      institution: "Stony Brook University",
      credential: "Bachelor of Engineering (BE), Electrical Engineering",
      period: "Aug 2013 – May 2017",
    },
  ],
  engineeringDomains: [
    "Low-Level Software Architecture",
    "Machine Learning",
    "Web Development & Platforms",
    "Embedded Electronics",
    "Computer-Controlled Systems",
    "Mathematics",
  ],
  topSkills: ["Leadership", "Finance", "Entrepreneurship"],
  certifications: [
    "Introduction to Responsible AI",
    "Capstone: Applying Project Management in the Real World",
    "Project Planning: Putting It All Together",
    "Version Control with Git",
    "Noogler Orientation Program",
  ],
  languages: [
    { name: "English", proficiency: "Native or Bilingual" },
    { name: "Spanish", proficiency: "Limited Working" },
    { name: "Portuguese", proficiency: "Limited Working" },
    { name: "German", proficiency: "Limited Working" },
  ],
  honors: [
    {
      title: "Eagle Scout",
      issuer: "Boy Scouts of America",
    },
  ],
};
