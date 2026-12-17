export type RoleLens = 'all' | 'ai-systems' | 'backend' | 'fullstack';

export interface Profile {
  name: string;
  headline: string;
  subheadline: string;
  location: string;
  phone: string;
  email: string;
  links: {
    linkedin: string;
    github: string;
  };
}

export interface Metric {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  client?: string;
  domain: string;
  period: string;
  location: string;
  bullets: string[];
  stack: string[];
}

export interface ArchitectureModule {
  id: string;
  name: string;
  layer: 'Routing' | 'Intelligence' | 'Memory' | 'Connectors' | 'Safety' | 'Verification';
  summary: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  tagline: string;
  stack: string[];
  roleLenses: Exclude<RoleLens, 'all'>[];
  highlights: string[];
  bullets: string[];
  featured?: boolean;
  architectureModules?: ArchitectureModule[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CodingPlatform {
  id: string;
  platform: string;
  solved: string;
  description: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  score: string;
  period: string;
  location: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  status?: string;
}

export const PROFILE: Profile = {
  name: 'Lovekush Kumar',
  headline: 'System Engineer & Local-First AI Systems Builder',
  subheadline:
    'Building production Java/Spring Boot backend services at TCS, sovereign local-first AI assistant systems (Aura), and full-stack FastAPI + SQLite inventory/GST platforms (Hero Genuine Parts).',
  location: 'Whitefield, Bengaluru, PIN 560066',
  phone: '+91-7633962723',
  email: '77loveraj63@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/lovekush-kumar-9478b4183/',
    github: 'https://github.com/Lovekush76',
  },
};

export const KEY_METRICS: Metric[] = [
  {
    id: 'cgpa',
    value: '9.16',
    label: 'B.Tech CSE CGPA',
    detail: 'Budge Budge Institute of Technology (2020–2024)',
  },
  {
    id: 'dsa',
    value: '1,100+',
    label: 'Problems Solved',
    detail: '300+ on LeetCode · 800+ across CodeChef',
  },
  {
    id: 'endpoints',
    value: '54',
    label: 'Aura API Endpoints',
    detail: 'Routing across 6 local LLMs via Ollama',
  },
  {
    id: 'tests',
    value: '493',
    label: 'Automated Tests',
    detail: 'Across 24 modules incl. adversarial & safety suites',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'tcs-se',
    company: 'Tata Consultancy Services (TCS)',
    role: 'System Engineer',
    domain: 'Java Development',
    period: 'May 2025 – Present',
    location: 'India',
    bullets: [
      'Developed Java applications using Java, Spring Boot, and SQL, building backend business logic and database integration.',
      'Performed debugging, issue analysis, and application testing, and implemented application features.',
    ],
    stack: ['Java', 'Spring Boot', 'SQL', 'Backend Logic', 'Debugging & Testing'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-assistant',
    title: 'Aura — AI Assistant',
    year: '2026',
    tagline:
      'Sovereign local-first multi-LLM assistant (Aura) with 54 API endpoints, gate-first routing, SQLite FTS5 memory, voice HUD & safety audit ledger',
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'Ollama', 'SQLite'],
    roleLenses: ['ai-systems', 'fullstack', 'backend'],
    featured: true,
    highlights: [
      '54 API endpoints',
      '6 local LLMs',
      'SQLite FTS5 + embeddings',
      '493 tests / 24 modules',
    ],
    bullets: [
      'Built Aura, a local-first AI assistant with 54 API endpoints, routing across six local LLMs via Ollama, and persistent episodic memory using SQLite FTS5 and embeddings.',
      'Added a gate-first router and read-only Google/Android connectors for exact calendar, email, and contact answers; secured tools with approval gates, SSRF protection, a code sandbox, and an audit ledger.',
      'Engineered an adaptive React + TypeScript HUD featuring a Developer Studio, Voice Studio (hands-free wake-word & local TTS), and Docker Compose deployment, backed by 493 automated tests across 24 modules including adversarial and safety suites.',
    ],
    architectureModules: [
      {
        id: 'gate-router',
        name: 'Gate-First Router',
        layer: 'Routing',
        summary:
          'Deterministic gate-first routing classifies intent and enforces safety gates before invoking connectors or model generation.',
      },
      {
        id: 'llm-orchestrator',
        name: '6-LLM Local Router (Ollama)',
        layer: 'Intelligence',
        summary:
          'Routes workloads across six local LLMs via Ollama through 54 FastAPI endpoints with low-latency streaming and React + TypeScript HUD.',
      },
      {
        id: 'sqlite-memory',
        name: 'SQLite FTS5 + Embeddings',
        layer: 'Memory',
        summary:
          'Hybrid sovereign memory combining SQLite FTS5 lexical search and vector embeddings for grounded recall.',
      },
      {
        id: 'readonly-connectors',
        name: 'Read-Only Google/Android Connectors',
        layer: 'Connectors',
        summary:
          'Exact calendar, email, and contact retrieval via strictly scoped read-only connectors.',
      },
      {
        id: 'security-controls',
        name: 'Approval Gates, SSRF, Sandbox & Audit Ledger',
        layer: 'Safety',
        summary:
          'Protects tool execution with explicit approval gates, SSRF protections, an isolated code sandbox, and an immutable audit ledger.',
      },
      {
        id: 'test-suite',
        name: '493 Automated Tests (24 Modules)',
        layer: 'Verification',
        summary:
          'Comprehensive unit, integration, UI, adversarial, and safety test suites verifying end-to-end reliability.',
      },
    ],
  },
  {
    id: 'hero-parts',
    title: 'Hero Parts — Ajeet Auto Centre',
    year: '2026',
    tagline:
      'Full-stack Hero MotoCorp genuine spare parts inventory, chassis VIN lookup, and Indian GST billing platform',
    stack: ['Python', 'FastAPI', 'SQLite', 'JavaScript', 'Docker', 'Pytest'],
    roleLenses: ['backend', 'fullstack'],
    highlights: [
      'Chassis VIN & rack search',
      'CGST/SGST & IGST billing',
      'Atomic stock & email invoices',
    ],
    bullets: [
      'Built a full-stack FastAPI + SQLite WAL stock and GST billing application for Hero MotoCorp Genuine Spares, organizing inventory by bike model, emission era (BS3–OBD-2), part system, rack location, and Hero chassis VIN prefixes.',
      'Implemented atomic business rules preventing negative stock, enforced return quantity checks, sequential GST bills (AAC-0001+), CGST+SGST / IGST tax calculation, printable A4 tax invoices, and F2 barcode scanner support.',
      'Added automated invoice emailing, Excel/CSV ledger exports, distributor stock-in, Grafana/telemetry monitoring, Docker/Render deployment config, and pytest integration tests.',
    ],
  },
  {
    id: 'train-management',
    title: 'Train Management System',
    year: '2025',
    tagline: 'Full-stack railway reservation, live availability, and admin operations platform',
    stack: ['Angular', 'Spring Boot', 'TypeScript', 'SQL'],
    roleLenses: ['backend', 'fullstack'],
    highlights: ['User & Admin portals', 'Real-time search', 'Payment & booking validation'],
    bullets: [
      'Developed a complete Train Management System with responsive user and admin interfaces for train registration, booking, cancellation, and profile management.',
      'Integrated SQL database for data storage and retrieval; implemented validations for registration, login, and booking workflows to ensure accuracy and security.',
      'Enabled real-time train search, availability checks, and payment processing, supporting both admin functions and customer services.',
    ],
  },
  {
    id: 'invoice-management',
    title: 'Invoice Management System',
    year: '2025',
    tagline: 'Automated vendor email invoice ingestion and one-click status tracking workflow',
    stack: ['JSP', 'Bootstrap', 'JavaScript', 'Spring Boot', 'SQL'],
    roleLenses: ['backend', 'fullstack'],
    highlights: ['Email invoice extraction', 'One-click workflow', 'SQL consistency & reporting'],
    bullets: [
      'Developed an automated system that fetches invoices from vendor emails, extracts relevant details, and securely uploads them into the database.',
      'Implemented a one-click workflow to process invoices, assign statuses (Paid, Unpaid, Sent to Accounts), and add remarks for tracking.',
      'Eliminated manual entry with centralized invoice management, real-time updates, SQL-backed data consistency, and monitoring and reporting options.',
    ],
  },
  {
    id: 'canteen-management',
    title: 'Canteen Management System',
    year: '2025',
    tagline: 'Role-based smart canteen ordering, live menu updates, billing & inventory tracking',
    stack: ['JSP', 'Bootstrap', 'JavaScript', 'Spring Boot', 'SQL'],
    roleLenses: ['backend', 'fullstack'],
    highlights: ['Role-based access', 'One-click ordering', 'Inventory & billing'],
    bullets: [
      'Developed a Smart Canteen Management System with automated ordering, billing, and inventory tracking, and role-based access for admin and customers.',
      'Integrated SQL database for menu, orders, and payments; implemented one-click ordering, real-time menu updates, and order status tracking to reduce manual effort.',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    category: 'Languages',
    items: ['Java', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'DSA Basics'],
  },
  {
    id: 'frameworks',
    category: 'Technologies & Frameworks',
    items: ['Spring Boot', 'JSP', 'Angular', 'React', 'FastAPI', 'HTML5', 'CSS', 'Bootstrap'],
  },
  {
    id: 'tools',
    category: 'Developer Tools',
    items: [
      'Eclipse',
      'IntelliJ',
      'XAMPP',
      'Sublime Text',
      'Ollama',
      'SQLite',
      'Linux',
      'HP LoadRunner',
      'JMeter',
      'Postman',
      'Splunk',
      'Grafana',
    ],
  },
  {
    id: 'coursework',
    category: 'Core Coursework',
    items: ['Java', 'OOPs', 'DBMS', 'Data Structures and Algorithms', 'SQL', 'Linux'],
  },
];

export const CODING_PLATFORMS: CodingPlatform[] = [
  {
    id: 'leetcode',
    platform: 'LeetCode',
    solved: '300+',
    description: 'Solved 300+ problems on LeetCode.',
  },
  {
    id: 'codechef',
    platform: 'CodeChef',
    solved: '800+',
    description: 'Solved 800+ problems across CodeChef.',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'bbit',
    institution: 'Budge Budge Institute of Technology, Kolkata',
    degree: 'B.Tech - Computer Science and Engineering',
    score: 'CGPA: 9.16',
    period: '2020 – 2024',
    location: 'Kolkata, West Bengal',
  },
  {
    id: 'spmc',
    institution: 'Sardar Patel Memorial College, Bihar Sharif',
    degree: 'Senior Secondary Education',
    score: 'Percentage: 80.8%',
    period: '2017 – 2019',
    location: 'Bihar Sharif, Bihar',
  },
  {
    id: 'sams',
    institution: 'Sadar Alam Memorial Secondary Education, Bihar Sharif',
    degree: 'Secondary Education',
    score: 'CGPA: 10',
    period: '2016 – 2017',
    location: 'Bihar Sharif, Bihar',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'qj-java',
    title: 'Java Full Stack',
    issuer: 'QJ Spiders',
    status: 'Completed',
  },
  {
    id: 'udemy-web',
    title: 'Web Development Masterclass',
    issuer: 'Udemy',
    status: 'Completed',
  },
  {
    id: 'udemy-dsa',
    title: 'Data Structure',
    issuer: 'Udemy',
    status: 'Completed',
  },
];
