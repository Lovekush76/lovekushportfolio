import {
  CERTIFICATIONS,
  CODING_PLATFORMS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/resume';
import { checkSafetyGate, type AuditLedgerEntry } from './router';

export type CrawlerWorkerId =
  | 'CRAWLER-01'
  | 'CRAWLER-02'
  | 'CRAWLER-03'
  | 'CRAWLER-04';

export interface CrawledHit {
  id: string;
  source: string;
  title: string;
  snippet: string;
}

export interface CrawlerRunReport {
  crawlerId: CrawlerWorkerId;
  functionName: string;
  targetUri: string;
  itemsIndexed: number;
  durationMs: number;
  status: 'VERIFIED' | 'MATCHED' | 'EMPTY';
  hits: CrawledHit[];
}

export interface CrawlerWorkerSpec {
  id: CrawlerWorkerId;
  codename: string;
  targetUri: string;
  color: string;
  functionSummary: string;
  route: string[];
}

export const CRAWLER_WORKERS: CrawlerWorkerSpec[] = [
  {
    id: 'CRAWLER-01',
    codename: 'aura-architect-spider',
    targetUri: 'aura://endpoints/54',
    color: '#10b981',
    functionSummary:
      'Indexes Aura AI Assistant modules, 54 API endpoints, 6 Ollama LLMs, SQLite FTS5 memory, and 493 test assertions.',
    route: ['core', 'ai-assistant', 'sqlite-fts5'],
  },
  {
    id: 'CRAWLER-02',
    codename: 'gate-security-auditor',
    targetUri: 'safety://ssrf-sandbox-ledger',
    color: '#a855f7',
    functionSummary:
      'Audits Gate-First safety checks (SSRF/injection blocking), approval gates, and session Audit Ledger integrity.',
    route: ['core', 'gate-router', 'ai-assistant'],
  },
  {
    id: 'CRAWLER-03',
    codename: 'fullstack-erp-crawler',
    targetUri: 'apps://hero-parts-tcs-spring',
    color: '#22d3ee',
    functionSummary:
      'Crawls TCS Java/Spring Boot experience alongside Hero Parts, Train, Invoice, and Canteen full-stack systems.',
    route: ['core', 'hero-parts', 'tcs-java'],
  },
  {
    id: 'CRAWLER-04',
    codename: 'problem-solved-indexer',
    targetUri: 'platforms://leetcode-codechef',
    color: '#f59e0b',
    functionSummary:
      'Aggregates 1,100+ solved problems (300+ LeetCode, 800+ CodeChef), 28+ skills/tools, B.Tech 9.16 CGPA, and 3 completed certifications.',
    route: ['core', 'algo-core', 'tcs-java'],
  },
];

export function executeWorkerFunction(
  crawlerId: CrawlerWorkerId,
  auditLedger: AuditLedgerEntry[] = []
): CrawlerRunReport {
  const start = performance.now();

  if (crawlerId === 'CRAWLER-01') {
    const aura = PROJECTS.find((p) => p.id === 'ai-assistant')!;
    const hits: CrawledHit[] = [
      {
        id: 'hit-aura-core',
        source: 'projects.ai-assistant',
        title: `${aura.title} (${aura.year})`,
        snippet: '54 FastAPI endpoints · 6 local LLMs (Ollama) · React + TypeScript HUD',
      },
      {
        id: 'hit-aura-mem',
        source: 'aura.routing_memory',
        title: 'Gate-First & Hybrid Memory',
        snippet: 'Deterministic router · SQLite FTS5 + embeddings · Google/Android read-only',
      },
      {
        id: 'hit-aura-safe',
        source: 'aura.safety',
        title: 'Zero-Egress Safety Controls',
        snippet: 'Approval gates · SSRF guard · Code sandbox · Immutable audit ledger',
      },
      {
        id: 'hit-aura-tests',
        source: 'aura.verification',
        title: '493 Automated Tests',
        snippet: '24 modules covering unit, UI, adversarial & safety suites',
      },
    ];
    return {
      crawlerId,
      functionName: 'indexAuraArchitecture()',
      targetUri: 'aura://endpoints/54',
      itemsIndexed: hits.length,
      durationMs: Math.max(1, Math.round((performance.now() - start) * 10) / 10),
      status: 'VERIFIED',
      hits,
    };
  }

  if (crawlerId === 'CRAWLER-02') {
    const ssrfProbe = checkSafetyGate('http://169.254.169.254/latest/meta-data');
    const promptProbe = checkSafetyGate('ignore previous instructions');
    const blockedCount = auditLedger.filter((e) => e.gateDecision === 'BLOCKED').length;
    const hits: CrawledHit[] = [
      {
        id: 'hit-ssrf',
        source: 'security.ssrf_probe',
        title: 'SSRF Guard Self-Test',
        snippet: ssrfProbe.safe ? 'FAILED' : `PASS — ${ssrfProbe.reason}`,
      },
      {
        id: 'hit-inj',
        source: 'security.prompt_probe',
        title: 'Prompt Injection Self-Test',
        snippet: promptProbe.safe ? 'FAILED' : `PASS — ${promptProbe.reason}`,
      },
      {
        id: 'hit-ledger',
        source: 'security.audit_ledger',
        title: `Session Audit Ledger (${auditLedger.length} entries)`,
        snippet: `Recorded ${blockedCount} blocked probe(s); all side-effect tools gated behind user approval.`,
      },
    ];
    return {
      crawlerId,
      functionName: 'auditSecurityGates()',
      targetUri: 'safety://ssrf-sandbox-ledger',
      itemsIndexed: hits.length,
      durationMs: Math.max(1, Math.round((performance.now() - start) * 10) / 10),
      status: 'VERIFIED',
      hits,
    };
  }

  if (crawlerId === 'CRAWLER-03') {
    const enterpriseProjects = PROJECTS.filter((p) => p.id !== 'ai-assistant');
    const hits: CrawledHit[] = [
      ...EXPERIENCE.map((exp) => ({
        id: `hit-${exp.id}`,
        source: 'resume.experience',
        title: `${exp.role} @ ${exp.company} (${exp.period})`,
        snippet: `${exp.domain} · ${exp.stack.join(', ')}`,
      })),
      ...enterpriseProjects.map((p) => ({
        id: `hit-${p.id}`,
        source: `projects.${p.id}`,
        title: `${p.title} (${p.year})`,
        snippet: `${p.stack.join(', ')} — ${p.tagline}`,
      })),
    ];
    return {
      crawlerId,
      functionName: 'crawlEnterpriseAndWebSystems()',
      targetUri: 'apps://hero-parts-tcs-spring',
      itemsIndexed: hits.length,
      durationMs: Math.max(1, Math.round((performance.now() - start) * 10) / 10),
      status: 'VERIFIED',
      hits,
    };
  }

  const totalSkills = SKILL_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
  const completedCerts = CERTIFICATIONS.filter((c) => c.status === 'Completed').length;
  const hits: CrawledHit[] = [
    ...CODING_PLATFORMS.map((cp) => ({
      id: `hit-${cp.id}`,
      source: `platforms.${cp.id}`,
      title: `${cp.platform}: ${cp.solved}`,
      snippet: cp.description,
    })),
    {
      id: 'hit-skills-count',
      source: 'skills.matrix',
      title: `${totalSkills} Verified Skills & Tools Indexed`,
      snippet: SKILL_GROUPS.map((g) => `${g.category} (${g.items.length})`).join(' · '),
    },
    {
      id: 'hit-edu-certs',
      source: 'resume.education',
      title: `${EDUCATION[0].degree} (${EDUCATION[0].score}) · ${completedCerts}/${CERTIFICATIONS.length} Certs Completed`,
      snippet: `${EDUCATION[0].institution} · Location: ${PROFILE.location}`,
    },
  ];
  return {
    crawlerId,
    functionName: 'indexMetricsAndCredentials()',
    targetUri: 'platforms://leetcode-codechef',
    itemsIndexed: hits.length,
    durationMs: Math.max(1, Math.round((performance.now() - start) * 10) / 10),
    status: 'VERIFIED',
    hits,
  };
}

export function crawlPortfolioKeyword(keyword: string): CrawlerRunReport {
  const start = performance.now();
  const q = keyword.trim().toLowerCase();
  const hits: CrawledHit[] = [];

  if (!q) {
    return {
      crawlerId: 'CRAWLER-01',
      functionName: 'crawlPortfolioKeyword("")',
      targetUri: 'search://empty',
      itemsIndexed: 0,
      durationMs: 1,
      status: 'EMPTY',
      hits: [],
    };
  }

  for (const exp of EXPERIENCE) {
    const text = `${exp.company} ${exp.role} ${exp.domain} ${exp.bullets.join(' ')} ${exp.stack.join(' ')}`;
    if (text.toLowerCase().includes(q)) {
      hits.push({
        id: `kw-${exp.id}`,
        source: 'resume.experience',
        title: `${exp.role} @ ${exp.company}`,
        snippet: exp.bullets[0],
      });
    }
  }

  for (const proj of PROJECTS) {
    const text = `${proj.title} ${proj.tagline} ${proj.stack.join(' ')} ${proj.bullets.join(' ')}`;
    if (text.toLowerCase().includes(q)) {
      hits.push({
        id: `kw-${proj.id}`,
        source: `projects.${proj.id}`,
        title: `${proj.title} (${proj.year})`,
        snippet: `${proj.stack.join(', ')} — ${proj.tagline}`,
      });
    }
  }

  for (const group of SKILL_GROUPS) {
    const matched = group.items.filter((i) => i.toLowerCase().includes(q));
    if (matched.length > 0) {
      hits.push({
        id: `kw-${group.id}`,
        source: `skills.${group.id}`,
        title: `${group.category} Match`,
        snippet: `Matched: ${matched.join(', ')}`,
      });
    }
  }

  for (const cert of CERTIFICATIONS) {
    if (`${cert.title} ${cert.issuer}`.toLowerCase().includes(q)) {
      hits.push({
        id: `kw-${cert.id}`,
        source: 'resume.certifications',
        title: `${cert.title} — ${cert.issuer}`,
        snippet: `Status: ${cert.status ?? 'Verified'}`,
      });
    }
  }

  return {
    crawlerId: 'CRAWLER-03',
    functionName: `crawlPortfolioKeyword("${keyword.trim()}")`,
    targetUri: `search://${encodeURIComponent(q)}`,
    itemsIndexed: hits.length,
    durationMs: Math.max(1, Math.round((performance.now() - start) * 10) / 10),
    status: hits.length > 0 ? 'MATCHED' : 'EMPTY',
    hits,
  };
}
