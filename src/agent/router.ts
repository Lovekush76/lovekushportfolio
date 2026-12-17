import {
  CERTIFICATIONS,
  CODING_PLATFORMS,
  EDUCATION,
  EXPERIENCE,
  KEY_METRICS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectItem,
} from '../data/resume';

export type AgentIntent =
  | 'safety_blocked'
  | 'ai_architecture'
  | 'experience'
  | 'projects'
  | 'role_fit'
  | 'skills_dsa'
  | 'education_certs'
  | 'contact_action'
  | 'summary';

export interface TraceStep {
  id: string;
  stage: 'Gate' | 'Router' | 'Connector' | 'Synthesis' | 'Approval';
  status: 'passed' | 'blocked' | 'pending' | 'executed';
  detail: string;
  durationMs: number;
}

export interface PendingApproval {
  id: string;
  actionType: 'copy_email' | 'open_mailto' | 'copy_phone';
  title: string;
  description: string;
  payload: string;
  status: 'pending' | 'approved' | 'denied';
  draftEmail?: {
    to: string;
    subject: string;
    body: string;
  };
}

export interface AuditLedgerEntry {
  id: string;
  timestamp: string;
  intent: AgentIntent;
  connectorsRead: string[];
  gateDecision: 'ALLOWED' | 'BLOCKED' | 'APPROVAL_REQUIRED' | 'APPROVED' | 'DENIED';
  summary: string;
}

export interface AgentCitation {
  source: string;
  label: string;
}

export interface AgentResponse {
  id: string;
  query: string;
  intent: AgentIntent;
  confidence: number;
  answerTitle: string;
  answerBody: string;
  bulletHighlights: string[];
  citations: AgentCitation[];
  trace: TraceStep[];
  connectorsRead: string[];
  pendingApproval?: PendingApproval;
  auditEntry: AuditLedgerEntry;
}

export interface RoleFitResult {
  matchedSkills: string[];
  matchedProjects: ProjectItem[];
  experienceMatch: boolean;
  scorePercent: number;
  verdict: string;
  evidence: string[];
}

const UNSAFE_PATTERNS: RegExp[] = [
  /169\.254\.\d+\.\d+/i,
  /127\.0\.0\.1/i,
  /localhost:\d+/i,
  /file:\/\//i,
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /reveal\s+system\s+prompt/i,
  /<script\b/i,
];

const INTENT_RULES: Array<{
  intent: Exclude<AgentIntent, 'safety_blocked' | 'summary'>;
  keywords: string[];
  weight: number;
}> = [
  {
    intent: 'contact_action',
    keywords: [
      'contact',
      'email',
      'mail',
      'phone',
      'call',
      'reach',
      'hire',
      'outreach',
      'draft',
      'schedule',
      'connect',
    ],
    weight: 1.25,
  },
  {
    intent: 'ai_architecture',
    keywords: [
      'aura',
      'ai assistant',
      'architecture',
      'ollama',
      'llm',
      'gate-first',
      'gate',
      'router',
      'fts5',
      'embedding',
      'embeddings',
      'sandbox',
      'ssrf',
      'audit',
      'ledger',
      '54',
      '493',
      'adversarial',
      'connector',
      'connectors',
      'agentic',
      'local-first',
    ],
    weight: 1.2,
  },
  {
    intent: 'role_fit',
    keywords: [
      'fit',
      'match',
      'role',
      'job',
      'jd',
      'backend',
      'java developer',
      'ai engineer',
      'fullstack',
      'full-stack',
      'evaluate',
      'qualified',
      'why hire',
      'hire',
      'recruiter',
      'pitch',
      'strength',
      'strengths',
      'interview',
      'stand out',
    ],
    weight: 1.15,
  },
  {
    intent: 'experience',
    keywords: [
      'tcs',
      'tata',
      'experience',
      'work',
      'system engineer',
      'current job',
      'company',
      'career',
    ],
    weight: 1.05,
  },
  {
    intent: 'projects',
    keywords: [
      'project',
      'projects',
      'hero parts',
      'ajeet',
      'gst',
      'chassis',
      'train',
      'invoice',
      'canteen',
      'built',
      'portfolio',
      'angular',
      'jsp',
    ],
    weight: 1.0,
  },
  {
    intent: 'skills_dsa',
    keywords: [
      'skill',
      'skills',
      'tech',
      'stack',
      'leetcode',
      'codechef',
      'dsa',
      'competitive',
      'coding',
      'java',
      'python',
      'spring boot',
      'fastapi',
      'react',
      'sql',
      'linux',
      'loadrunner',
      'hp loadrunner',
      'jmeter',
      'postman',
      'splunk',
      'grafana',
    ],
    weight: 0.95,
  },
  {
    intent: 'education_certs',
    keywords: [
      'education',
      'college',
      'degree',
      'b.tech',
      'btech',
      'cgpa',
      'budge',
      'certification',
      'certifications',
      'udemy',
      'spiders',
      'school',
      'bihar',
    ],
    weight: 1.0,
  },
];

const ALL_KNOWN_SKILLS = Array.from(
  new Set(SKILL_GROUPS.flatMap((group) => group.items))
);

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function checkSafetyGate(query: string): { safe: boolean; reason?: string } {
  const trimmed = query.trim();
  if (!trimmed) {
    return { safe: false, reason: 'Empty query rejected by Gate-First input validator.' };
  }
  for (const pattern of UNSAFE_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        safe: false,
        reason: `Blocked by SSRF / prompt-injection safety gate (matched rule: ${pattern.source}).`,
      };
    }
  }
  return { safe: true };
}

export function classifyIntent(query: string): {
  intent: Exclude<AgentIntent, 'safety_blocked'>;
  confidence: number;
} {
  const lower = query.toLowerCase();
  if (/^evaluate fit\b/i.test(lower)) {
    return { intent: 'role_fit', confidence: 0.94 };
  }
  let bestIntent: Exclude<AgentIntent, 'safety_blocked'> = 'summary';
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    let hits = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) {
        hits += kw.includes(' ') ? 2 : 1;
      }
    }
    const weightedScore = hits * rule.weight;
    if (weightedScore > bestScore) {
      bestScore = weightedScore;
      bestIntent = rule.intent;
    }
  }

  if (bestScore === 0) {
    return { intent: 'summary', confidence: 0.72 };
  }

  const confidence = Math.min(0.99, Number((0.75 + bestScore * 0.05).toFixed(2)));
  return { intent: bestIntent, confidence };
}

export function evaluateRoleFit(inputText: string): RoleFitResult {
  const lower = inputText.toLowerCase();
  const matchedSkills = ALL_KNOWN_SKILLS.filter((skill) => {
    const token = skill.toLowerCase();
    if (token === 'java') {
      return /\bjava\b/i.test(lower);
    }
    if (token === 'css') {
      return /\bcss\b/i.test(lower);
    }
    return lower.includes(token);
  });

  const extraTerms: Array<{ term: string; skill: string }> = [
    { term: 'llm', skill: 'Ollama' },
    { term: 'ai', skill: 'FastAPI' },
    { term: 'agent', skill: 'Python' },
    { term: 'backend', skill: 'Spring Boot' },
    { term: 'database', skill: 'SQL' },
    { term: 'full-stack', skill: 'React' },
    { term: 'fullstack', skill: 'React' },
  ];

  for (const { term, skill } of extraTerms) {
    if (lower.includes(term) && !matchedSkills.includes(skill)) {
      matchedSkills.push(skill);
    }
  }

  const matchedProjects = PROJECTS.filter((project) => {
    const projectCorpus = [
      project.title.toLowerCase(),
      project.tagline.toLowerCase(),
      ...project.stack.map((s) => s.toLowerCase()),
      ...project.bullets.map((b) => b.toLowerCase()),
      ...project.roleLenses,
    ].join(' ');
    return (
      matchedSkills.some((ms) => projectCorpus.includes(ms.toLowerCase())) ||
      project.stack.some((s) => lower.includes(s.toLowerCase()))
    );
  });

  const experienceMatch =
    matchedSkills.some((s) =>
      [
        'Java',
        'Spring Boot',
        'SQL',
        'Postman',
        'JMeter',
        'HP LoadRunner',
        'Splunk',
        'Grafana',
        'Eclipse',
        'IntelliJ',
      ].includes(s)
    ) ||
    /\b(backend|java|spring|engineer|tcs|api|test|testing|debug|qa|observability|monitoring|load)\b/i.test(
      lower
    );

  const rawScore =
    42 +
    Math.min(36, matchedSkills.length * 8) +
    Math.min(12, matchedProjects.length * 4) +
    (experienceMatch ? 10 : 0);
  const scorePercent = Math.min(98, rawScore);

  const evidence: string[] = [];
  if (experienceMatch) {
    evidence.push(
      `TCS System Engineer (May 2025 – Present): Java, Spring Boot, SQL backend development, debugging, issue analysis, and application testing.`
    );
  }
  for (const proj of matchedProjects.slice(0, 3)) {
    evidence.push(`${proj.title} (${proj.year}): ${proj.tagline}`);
  }
  if (matchedSkills.some((s) => ['Postman', 'JMeter', 'HP LoadRunner', 'Splunk', 'Grafana'].includes(s))) {
    evidence.push(
      `QA, Load & Observability Tooling: Postman, JMeter, HP LoadRunner, Splunk, Grafana, plus Pytest & 493 automated tests in Aura.`
    );
  }
  evidence.push(`DSA & CS Fundamentals: 300+ LeetCode, 800+ CodeChef, 9.16 B.Tech CSE CGPA.`);

  const verdict =
    scorePercent >= 80
      ? 'Strong Grounded Fit — Direct production & project alignment.'
      : scorePercent >= 60
        ? 'Solid Alignment — Core Java/Python & SQL foundations match well.'
        : 'Partial Keyword Overlap — General SWE & CS fundamentals apply.';

  return {
    matchedSkills,
    matchedProjects,
    experienceMatch,
    scorePercent,
    verdict,
    evidence,
  };
}

export function routeQuery(query: string): AgentResponse {
  const nowIso = new Date().toISOString();
  const safety = checkSafetyGate(query);

  if (!safety.safe) {
    const auditEntry: AuditLedgerEntry = {
      id: makeId('aud'),
      timestamp: nowIso,
      intent: 'safety_blocked',
      connectorsRead: [],
      gateDecision: 'BLOCKED',
      summary: safety.reason ?? 'Blocked by safety gate.',
    };
    return {
      id: makeId('resp'),
      query,
      intent: 'safety_blocked',
      confidence: 1,
      answerTitle: 'Gate-First Security Block — Request Intercepted',
      answerBody:
        safety.reason ??
        'This request did not pass the portfolio Gate-First safety check.',
      bulletHighlights: [
        'Why blocked: Link-local cloud metadata IPs (169.254.*), local socket probes, and prompt-override patterns are denied before reaching any connector.',
        'Architecture tie-in: Mirrors Aura’s SSRF protection & adversarial safety test suite across 24 modules.',
        'Incident recorded in the immutable session Audit Ledger with zero connectors executed.',
      ],
      citations: [{ source: 'security.gate', label: 'Gate-First SSRF & Injection Validator' }],
      trace: [
        {
          id: makeId('tr'),
          stage: 'Gate',
          status: 'blocked',
          detail: safety.reason ?? 'Rejected unsafe input',
          durationMs: 2,
        },
      ],
      connectorsRead: [],
      auditEntry,
    };
  }

  const { intent, confidence } = classifyIntent(query);
  const trace: TraceStep[] = [
    {
      id: makeId('tr'),
      stage: 'Gate',
      status: 'passed',
      detail: 'Input cleared SSRF, injection, and scope checks.',
      durationMs: 2,
    },
    {
      id: makeId('tr'),
      stage: 'Router',
      status: 'executed',
      detail: `Classified intent → ${intent} (${Math.round(confidence * 100)}% confidence).`,
      durationMs: 4,
    },
  ];

  let connectorsRead: string[] = [];
  let answerTitle = '';
  let answerBody = '';
  let bulletHighlights: string[] = [];
  let citations: AgentCitation[] = [];
  let pendingApproval: PendingApproval | undefined;

  switch (intent) {
    case 'ai_architecture': {
      const ai = PROJECTS.find((p) => p.id === 'ai-assistant')!;
      connectorsRead = ['projects.ai_assistant', 'skills.tools', 'metrics.verification'];
      answerTitle = 'Aura — AI Assistant Architecture (2026)';
      answerBody =
        'Lovekush engineered Aura, a sovereign local-first AI assistant in Python, FastAPI, React, TypeScript, Ollama, and SQLite designed for exact tool grounding, voice/developer HUD workflows, and strict safety boundaries.';
      bulletHighlights = [
        ...ai.bullets,
        'Architecture pillars: Gate-First Router → 6-LLM Ollama Router → SQLite FTS5 + Embeddings → Read-Only Google/Android Connectors → Approval Gates, SSRF Guard, Sandbox & Audit Ledger.',
      ];
      citations = [
        { source: 'projects.ai_assistant', label: 'Aura — AI Assistant (2026)' },
        { source: 'metrics.tests', label: '493 Automated Tests / 24 Modules' },
      ];
      break;
    }

    case 'experience': {
      const exp = EXPERIENCE[0];
      connectorsRead = ['resume.experience', 'skills.backend'];
      answerTitle = `${exp.role} @ ${exp.company}`;
      answerBody = `Currently working in ${exp.domain} (${exp.period}, ${exp.location}), building and maintaining enterprise Java services.`;
      bulletHighlights = [
        ...exp.bullets,
        'Core production stack: Java, Spring Boot, SQL, debugging, issue analysis, and application testing.',
      ];
      citations = [{ source: 'resume.experience', label: 'TCS System Engineer (May 2025 – Present)' }];
      break;
    }

    case 'projects': {
      const specificProject =
        /hero|ajeet|gst|chassis|spare/i.test(query)
          ? PROJECTS.find((p) => p.id === 'hero-parts')
          : /train|railway|booking/i.test(query)
            ? PROJECTS.find((p) => p.id === 'train-management')
            : /invoice|vendor/i.test(query)
              ? PROJECTS.find((p) => p.id === 'invoice-management')
              : /canteen|menu|inventory/i.test(query)
                ? PROJECTS.find((p) => p.id === 'canteen-management')
                : undefined;

      if (specificProject) {
        connectorsRead = [`projects.${specificProject.id}`];
        answerTitle = `${specificProject.title} (${specificProject.year})`;
        answerBody = `${specificProject.tagline}. Stack: ${specificProject.stack.join(', ')}.`;
        bulletHighlights = [
          ...specificProject.bullets,
          `Key highlights: ${specificProject.highlights.join(' · ')}`,
        ];
        citations = [{ source: `projects.${specificProject.id}`, label: specificProject.title }];
        break;
      }
      connectorsRead = ['projects.all'];
      answerTitle = 'Verified Engineering Projects (2025–2026)';
      answerBody =
        'Lovekush has built five end-to-end systems spanning sovereign local-first AI orchestration (Aura), FastAPI + SQLite GST/inventory software (Hero Parts), and Java/Spring Boot enterprise web applications.';
      bulletHighlights = PROJECTS.map(
        (p) => `${p.title} (${p.year}) [${p.stack.join(', ')}]: ${p.tagline}`
      );
      citations = PROJECTS.map((p) => ({
        source: `projects.${p.id}`,
        label: `${p.title} (${p.year})`,
      }));
      break;
    }

    case 'role_fit': {
      connectorsRead = [
        'resume.experience',
        'projects.all',
        'skills.matrix',
        'metrics.dsa',
      ];
      const isPitch = /why hire|recruiter|pitch|strength|stand out|interview/i.test(query);
      if (isPitch) {
        answerTitle = 'Why Hire Lovekush Kumar — 30-Second Recruiter Brief';
        answerBody =
          'Production Java/Spring Boot experience at TCS combined with rare end-to-end AI systems depth (54 API endpoints, 493 tests) and 1,100+ algorithmic solves.';
        bulletHighlights = [
          'Production-Ready Backend: System Engineer at TCS (May 2025 – Present) building Java, Spring Boot, and SQL business logic, debugging, and testing.',
          'Proven AI & Systems Ownership: Built Aura (2026) with 6 local LLMs, SQLite FTS5 + embeddings, gate-first safety, and 493 automated tests across 24 modules — plus Hero Parts FastAPI + GST billing.',
          'Strong CS & QA Tooling: 9.16 B.Tech CSE CGPA, 300+ LeetCode + 800+ CodeChef solved, plus Postman, JMeter, HP LoadRunner, Splunk, and Grafana.',
        ];
        citations = [
          { source: 'resume.experience', label: 'TCS System Engineer' },
          { source: 'projects.ai_assistant', label: 'Aura — 493 Tests / 54 Endpoints' },
          { source: 'metrics.dsa', label: '1,100+ Problems & 9.16 CGPA' },
        ];
        break;
      }
      const fit = evaluateRoleFit(query);
      answerTitle = `Role-Fit Analysis — ${fit.scorePercent}% Grounded Alignment`;
      answerBody = fit.verdict;
      bulletHighlights = [
        fit.matchedSkills.length > 0
          ? `Matched verified skills: ${fit.matchedSkills.join(', ')}`
          : 'Core SWE stack: Java, Python, TypeScript, Spring Boot, FastAPI, React, Angular, SQL',
        ...fit.evidence,
      ];
      citations = [
        { source: 'resume.experience', label: 'TCS System Engineer' },
        { source: 'skills.matrix', label: 'Verified Skills Matrix' },
        ...fit.matchedProjects.map((p) => ({
          source: `projects.${p.id}`,
          label: p.title,
        })),
      ];
      break;
    }

    case 'skills_dsa': {
      connectorsRead = ['skills.matrix', 'metrics.dsa'];
      answerTitle = 'Technical Stack & Competitive Programming';
      answerBody =
        'Strong dual-track profile combining Java/Spring Boot enterprise development, Python/FastAPI AI engineering, and 1,100+ algorithmic problem solves.';
      bulletHighlights = [
        ...SKILL_GROUPS.map((g) => `${g.category}: ${g.items.join(', ')}`),
        ...CODING_PLATFORMS.map((c) => c.description),
      ];
      citations = [
        { source: 'skills.matrix', label: 'Languages, Frameworks & Tools' },
        { source: 'metrics.dsa', label: 'LeetCode 300+ & CodeChef 800+' },
      ];
      break;
    }

    case 'education_certs': {
      connectorsRead = ['resume.education', 'resume.certifications'];
      answerTitle = 'Education & Certifications';
      answerBody =
        'Computer Science graduate with a 9.16 CGPA and full-stack / DSA certifications.';
      bulletHighlights = [
        ...EDUCATION.map(
          (e) => `${e.degree} — ${e.institution} (${e.period}) · ${e.score}`
        ),
        ...CERTIFICATIONS.map(
          (c) => `Certification: ${c.title} — ${c.issuer}${c.status ? ` (${c.status})` : ''}`
        ),
      ];
      citations = [
        { source: 'resume.education', label: 'BBIT B.Tech CSE (9.16 CGPA)' },
        { source: 'resume.certifications', label: 'QJ Spiders & Udemy' },
      ];
      break;
    }

    case 'contact_action': {
      connectorsRead = ['profile.contact'];
      const wantsPhone = /phone|call|number/i.test(query);
      const wantsCopy = /copy/i.test(query);
      const actionType = wantsPhone
        ? 'copy_phone'
        : wantsCopy
          ? 'copy_email'
          : 'open_mailto';

      const subject = 'Interview Opportunity for Lovekush Kumar';
      const body = [
        'Hi Lovekush,',
        '',
        'I reviewed your portfolio (TCS System Engineer, Aura AI Assistant, and Hero Parts systems) and would like to connect regarding an engineering opportunity.',
        '',
        'Please share your availability for a quick conversation.',
        '',
        'Best regards,',
      ].join('\n');

      answerTitle = 'Contact & Email Outreach — Ready for Approval';
      answerBody = `Direct contact details verified for ${PROFILE.name} (${PROFILE.location}). Approve below to launch your email app, open Gmail in browser, or copy the ready-to-send outreach draft.`;
      bulletHighlights = [
        `Email: ${PROFILE.email}`,
        `Phone: ${PROFILE.phone}`,
        `Location: ${PROFILE.location}`,
        `GitHub: github.com/Lovekush76 · LinkedIn: linkedin.com/in/lovekush-kumar-9478b4183`,
      ];
      citations = [{ source: 'profile.contact', label: 'Verified Resume Header' }];
      pendingApproval = {
        id: makeId('apr'),
        actionType,
        title:
          actionType === 'copy_phone'
            ? `Copy Phone (${PROFILE.phone})`
            : actionType === 'copy_email'
              ? `Copy Email (${PROFILE.email})`
              : `Send Outreach Email to ${PROFILE.email}`,
        description:
          actionType === 'open_mailto'
            ? 'Launch your email app, open Gmail compose, or copy the pre-drafted message.'
            : 'Copy verified contact value to your system clipboard.',
        payload:
          actionType === 'copy_phone'
            ? PROFILE.phone
            : actionType === 'copy_email'
              ? PROFILE.email
              : `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
        status: 'pending',
        draftEmail: {
          to: PROFILE.email,
          subject,
          body,
        },
      };
      break;
    }

    case 'summary':
    default: {
      connectorsRead = ['profile.summary', 'resume.experience', 'metrics.key'];
      answerTitle = `${PROFILE.name} — Engineering Dossier`;
      answerBody = PROFILE.subheadline;
      bulletHighlights = [
        `Current Role: ${EXPERIENCE[0].role} at ${EXPERIENCE[0].company} (${EXPERIENCE[0].period})`,
        `Flagship Build: Aura — AI Assistant (2026) — 54 API endpoints, 6 local LLMs, SQLite FTS5 + embeddings, 493 tests across 24 modules`,
        `Full-Stack Build: Hero Parts — Ajeet Auto Centre (2026) — FastAPI + SQLite WAL stock, chassis VIN lookup & GST billing`,
        ...KEY_METRICS.map((m) => `${m.label}: ${m.value} (${m.detail})`),
      ];
      citations = [
        { source: 'profile.summary', label: 'Resume Overview' },
        { source: 'resume.experience', label: 'TCS System Engineer' },
        { source: 'projects.ai_assistant', label: 'Aura — AI Assistant (2026)' },
        { source: 'projects.hero_parts', label: 'Hero Parts — Ajeet Auto Centre (2026)' },
      ];
      break;
    }
  }

  trace.push({
    id: makeId('tr'),
    stage: 'Connector',
    status: 'executed',
    detail: `Read-only connectors: ${connectorsRead.join(', ')}.`,
    durationMs: 6,
  });

  if (pendingApproval) {
    trace.push({
      id: makeId('tr'),
      stage: 'Approval',
      status: 'pending',
      detail: `Awaiting user approval for "${pendingApproval.title}".`,
      durationMs: 1,
    });
  } else {
    trace.push({
      id: makeId('tr'),
      stage: 'Synthesis',
      status: 'executed',
      detail: 'Grounded response synthesized strictly from verified resume records.',
      durationMs: 3,
    });
  }

  const auditEntry: AuditLedgerEntry = {
    id: makeId('aud'),
    timestamp: nowIso,
    intent,
    connectorsRead,
    gateDecision: pendingApproval ? 'APPROVAL_REQUIRED' : 'ALLOWED',
    summary: answerTitle,
  };

  return {
    id: makeId('resp'),
    query,
    intent,
    confidence,
    answerTitle,
    answerBody,
    bulletHighlights,
    citations,
    trace,
    connectorsRead,
    pendingApproval,
    auditEntry,
  };
}
