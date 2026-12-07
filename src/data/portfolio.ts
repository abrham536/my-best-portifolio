export type ProjectCategory =
  | "All"
  | "Deep Learning (CNN)"
  | "Machine Learning"
  | "Full-Stack Web"
  | "Mobile App";

export interface ProjectCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, "All">;
  badge: string;
  accent: "emerald" | "cyan" | "violet" | "amber" | "rose";
  summary: string;
  problem: string;
  solution: string;
  architecture: string[];
  highlights: string[];
  techStack: string[];
  metricsLabel: string;
  metricsValue: string;
  githubUrl: string;
  liveDemoUrl?: string;
  status: string;
  featured: boolean;
}

export const PROFILE = {
  name: "Abrham Mesfin",
  initials: "AM",
  role: "4th-Year Computer Science Student",
  headline: "Full-Stack Web, Mobile App & ML / Deep Learning Engineer",
  tagline:
    "Building practical software systems and intelligent models — from Convolutional Neural Networks and predictive ML pipelines to full-stack platforms and mobile applications.",
  location: "Debre Berhan, Ethiopia",
  university: "Debre Berhan University",
  degree: "B.Sc. in Computer Science (4th Year)",
  availability: "Open to Internships, Graduate Roles & Junior Software / ML Positions",
  githubUsername: "abrham536",
  githubUrl: "https://github.com/abrham536",
  // Update these with your real contact & profile links before deploying
  email: "abrham.mesfin@example.com",
  linkedinUrl: "https://linkedin.com/in/abrham536",
};

export const CORE_PILLARS = [
  {
    id: "cnn",
    title: "Deep Learning & CNNs",
    short: "Computer Vision",
    description:
      "Designing, training, and evaluating Convolutional Neural Networks for image classification, data augmentation, and visual pattern recognition.",
    tools: ["Python", "TensorFlow / Keras", "PyTorch", "OpenCV", "CNN"],
  },
  {
    id: "ml",
    title: "Machine Learning",
    short: "Predictive Modeling",
    description:
      "End-to-end supervised learning workflows: exploratory data analysis, feature engineering, model comparison, and performance evaluation.",
    tools: ["Scikit-Learn", "Pandas", "NumPy", "Feature Engineering", "Evaluation"],
  },
  {
    id: "fullstack",
    title: "Full-Stack Web",
    short: "End-to-End Systems",
    description:
      "Architecting responsive frontends, RESTful APIs, relational databases, and role-based management systems for real community needs.",
    tools: ["React", "Next.js", "TypeScript", "Node.js / Express", "SQL / REST API"],
  },
  {
    id: "mobile",
    title: "Mobile Development",
    short: "Cross-Platform / Android",
    description:
      "Building intuitive mobile applications with structured state management, secure authentication flows, and clean user interfaces.",
    tools: ["Mobile UI/UX", "API Integration", "Auth & Validation", "State Management"],
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: "potato-disease-cnn",
    title: "Potato Disease Identification System",
    subtitle: "Deep Learning Image Classification with CNN",
    category: "Deep Learning (CNN)",
    badge: "Deep Learning • CNN",
    accent: "emerald",
    summary:
      "A Convolutional Neural Network (CNN) model trained to classify potato leaf images into healthy and diseased categories (Early Blight, Late Blight, Healthy) to support faster agricultural screening.",
    problem:
      "Manual inspection of crop leaf diseases is slow, subjective, and difficult to scale for farmers without access to plant pathology specialists.",
    solution:
      "Built an image classification pipeline using a Convolutional Neural Network with image preprocessing, normalization, and data augmentation to extract leaf texture and lesion features automatically.",
    architecture: [
      "Image preprocessing pipeline: resizing, pixel normalization, and train/validation/test splitting.",
      "Data augmentation (rotations, flips, zoom) to reduce overfitting and improve generalization.",
      "Multi-layer CNN feature extractor (Conv2D, BatchNorm/Pooling, ReLU) with Dense softmax classifier.",
      "Model evaluation using accuracy/loss curves and confusion matrix analysis across classes.",
    ],
    highlights: [
      "Automated leaf disease classification from raw RGB plant images",
      "Regularized CNN pipeline designed to minimize overfitting",
      "Ready for integration into web or mobile inference endpoints",
    ],
    techStack: ["Python", "CNN", "Deep Learning", "TensorFlow / Keras", "NumPy", "Computer Vision"],
    metricsLabel: "Evaluation Focus",
    metricsValue: "Multi-class CNN (Early Blight / Late Blight / Healthy)",
    githubUrl: "https://github.com/abrham536",
    status: "Academic / Research Project",
    featured: true,
  },
  {
    id: "road-safety-prediction",
    title: "Road Safety Prediction Model",
    subtitle: "Machine Learning Risk & Accident Severity Prediction",
    category: "Machine Learning",
    badge: "Machine Learning",
    accent: "cyan",
    summary:
      "A supervised Machine Learning pipeline analyzing road, environmental, and traffic features to predict accident risk and severity patterns for safer transport planning.",
    problem:
      "Traffic safety planners need data-driven insights to identify high-risk road conditions and contributing factors before severe incidents occur.",
    solution:
      "Developed an end-to-end ML workflow covering missing-value handling, categorical encoding, feature selection, and comparative evaluation across classification algorithms.",
    architecture: [
      "Exploratory Data Analysis (EDA) to inspect feature distributions, correlations, and class imbalance.",
      "Preprocessing pipeline for missing values, categorical encoding, and feature scaling.",
      "Trained and compared supervised ML models (e.g., Random Forest, Logistic Regression, Decision Trees / Gradient Boosting).",
      "Evaluated generalization with precision, recall, F1-score, and feature importance ranking.",
    ],
    highlights: [
      "Structured preprocessing pipeline preventing data leakage",
      "Interpretable feature importance insights on road & environmental risk factors",
      "Benchmark comparison across multiple classical ML classifiers",
    ],
    techStack: ["Python", "Scikit-Learn", "Pandas", "NumPy", "Matplotlib / Seaborn", "ML Pipeline"],
    metricsLabel: "Pipeline Scope",
    metricsValue: "EDA + Feature Engineering + Model Comparison",
    githubUrl: "https://github.com/abrham536",
    status: "ML Academic Project",
    featured: true,
  },
  {
    id: "north-shewa-goods-distribution",
    title: "Essential Goods Distribution Management System",
    subtitle: "Full-Stack Web Platform for North Shewa",
    category: "Full-Stack Web",
    badge: "Full-Stack Web",
    accent: "violet",
    summary:
      "A full-stack web application designed for North Shewa to manage inventory, quota allocation, distribution tracking, and reporting for essential goods.",
    problem:
      "Manual paper-based tracking of essential goods distribution creates bottlenecks, inventory discrepancies, and limited visibility across distribution centers.",
    solution:
      "Engineered a centralized full-stack management web platform supporting structured records, allocation workflows, role-based access, and real-time distribution status tracking.",
    architecture: [
      "Role-based web interface for administrators, distribution officers, and reporting views.",
      "Structured backend API handling goods inventory, beneficiary/center records, and allocation transactions.",
      "Relational data modeling for suppliers, stock batches, distribution points, and audit logs.",
      "Input validation, status tracking, and searchable operational dashboards.",
    ],
    highlights: [
      "Streamlines essential goods allocation and inventory visibility for North Shewa",
      "Reduces manual record errors through structured CRUD and validation workflows",
      "Designed with clear separation of frontend UI, API routes, and persistent database",
    ],
    techStack: ["React / Web UI", "Full-Stack", "REST API", "Database", "Authentication", "SQL"],
    metricsLabel: "Domain Impact",
    metricsValue: "Regional Supply & Distribution Tracking",
    githubUrl: "https://github.com/abrham536",
    status: "Full-Stack System",
    featured: true,
  },
  {
    id: "dbu-student-union-election",
    title: "Student Union Election App",
    subtitle: "Mobile Application for Debre Berhan University Student Union",
    category: "Mobile App",
    badge: "Mobile App",
    accent: "amber",
    summary:
      "A dedicated mobile application built for the Debre Berhan University Student Union to streamline candidate browsing, voter verification, and digital election participation.",
    problem:
      "Traditional campus elections involve long queues, manual ballot counting, and delayed result communication across university campuses.",
    solution:
      "Built a mobile voting and election management application providing verified student access, candidate profiles, one-vote-per-student enforcement, and transparent tallying.",
    architecture: [
      "Mobile client interface with clean onboarding, candidate manifesto views, and ballot submission flow.",
      "Voter authentication and eligibility checks to prevent duplicate voting.",
      "Structured election state management for active polls, positions, and candidate lists.",
      "Real-time or synchronized tally aggregation for fast, transparent election results.",
    ],
    highlights: [
      "Tailored for Debre Berhan University Student Union election workflows",
      "Enforces single-vote integrity and clear ballot confirmation UX",
      "Accessible mobile-first navigation for students on campus",
    ],
    techStack: ["Mobile Development", "UI/UX", "Authentication", "State Management", "Backend Sync"],
    metricsLabel: "Target Users",
    metricsValue: "Debre Berhan University Student Union",
    githubUrl: "https://github.com/abrham536",
    status: "Mobile Project",
    featured: true,
  },
  {
    id: "smart-todo-management",
    title: "Smart To-Do List Management System",
    subtitle: "Interactive Web Task & Deadline Manager (Live Demo Included)",
    category: "Full-Stack Web",
    badge: "Web Engineering • Live",
    accent: "rose",
    summary:
      "A responsive, accessible task management web application built from scratch with HTML, CSS, and modular vanilla JavaScript — featuring multi-user data isolation, automated deadline reminders, and JSON backup/restore.",
    problem:
      "Simple to-do lists often lack multi-user isolation, deadline alerting, and structured filtering needed for academic and project workloads.",
    solution:
      "Implemented a zero-dependency client application with clean state management, dark/light theming, keyboard shortcuts (N, /), undo toast recovery, and browser notification support.",
    architecture: [
      "Per-user LocalStorage namespace isolation for tasks and notification histories.",
      "Automated reminder engine triggering 1-day-before and due-today deadline alerts.",
      "Real-time search, category/status filtering, priority cycling, and due-date sorting.",
      "Full CRUD edit modal, undo snapshot recovery, and JSON export/import validation.",
    ],
    highlights: [
      "Working live interactive demo bundled directly in this portfolio",
      "Zero external framework overhead — pure semantic HTML, CSS variables, and ES6+ JS",
      "Accessible modal dialogs, ARIA live regions, and responsive mobile layout",
    ],
    techStack: ["HTML5", "CSS3", "Vanilla JavaScript", "LocalStorage", "Notifications API"],
    metricsLabel: "Live Demo",
    metricsValue: "Interactive App Included",
    githubUrl: "https://github.com/abrham536",
    liveDemoUrl: "/demos/smart-todo/index.html",
    status: "Active Workspace Project",
    featured: false,
  },
];

export const SKILL_GROUPS = [
  {
    title: "AI, ML & Deep Learning",
    items: [
      "Convolutional Neural Networks (CNN)",
      "Supervised ML (Classification & Regression)",
      "Data Preprocessing & Augmentation",
      "Model Evaluation (F1, Confusion Matrix)",
      "Python, NumPy, Pandas, Scikit-Learn",
      "TensorFlow / Keras / PyTorch",
    ],
  },
  {
    title: "Full-Stack Web Development",
    items: [
      "React & Next.js (App Router)",
      "TypeScript & Modern JavaScript (ES6+)",
      "HTML5, CSS3 & Tailwind CSS",
      "RESTful APIs & Authentication",
      "Relational Databases & SQL",
      "Responsive & Accessible UI Design",
    ],
  },
  {
    title: "Mobile & CS Foundations",
    items: [
      "Mobile App Architecture & State Management",
      "Data Structures & Algorithms",
      "Object-Oriented Programming (OOP)",
      "Software Engineering & System Design",
      "Database Management Systems",
      "Git, GitHub & Version Control",
    ],
  },
];

export const ACADEMIC_MILESTONES = [
  {
    period: "4th Year (Current)",
    title: "B.Sc. in Computer Science",
    institution: "Debre Berhan University",
    details:
      "Focusing on applied Machine Learning, Deep Learning (CNN computer vision), Full-Stack Web Engineering, and Mobile Application Development.",
  },
  {
    period: "Applied AI & Vision",
    title: "CNN & Predictive ML Modeling",
    institution: "Academic Research & Coursework",
    details:
      "Built the Potato Disease Identification CNN classifier and Road Safety Prediction ML pipeline with rigorous preprocessing and evaluation.",
  },
  {
    period: "Campus & Regional Systems",
    title: "Production-Oriented Student & Community Software",
    institution: "Full-Stack & Mobile Projects",
    details:
      "Developed the Essential Goods Distribution Management System (North Shewa) and the Student Union Election App (Debre Berhan University).",
  },
];
