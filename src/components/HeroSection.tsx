import {
  Briefcase,
  Building2,
  CalendarCheck,
  Check,
  ClipboardCopy,
  Copy,
  Cpu,
  ExternalLink,
  Layers,
  MapPin,
  Printer,
  Radar,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { KEY_METRICS, PROFILE } from '../data/resume';
import { HudReveal } from './HudReveal';

interface HeroSectionProps {
  onAskPrompt: (prompt: string) => void;
  onOpenPalette: () => void;
}

type RecruiterTrack = 'backend' | 'ai' | 'fullstack';

const TRACK_DETAILS: Record<
  RecruiterTrack,
  {
    label: string;
    roleTitle: string;
    highlights: string[];
    stack: string[];
    prompt: string;
  }
> = {
  backend: {
    label: 'Java Backend',
    roleTitle: 'Java / Spring Boot & API Engineer',
    highlights: [
      'System Engineer @ TCS (May 2025 – Present): Java, Spring Boot, SQL backend & testing.',
      'Built Train, Invoice & Canteen systems with Spring Boot + SQL validation workflows.',
      'Hands-on with Postman, JMeter, HP LoadRunner, Splunk & Grafana observability.',
    ],
    stack: ['Java', 'Spring Boot', 'SQL', 'Postman', 'JMeter', 'Grafana'],
    prompt: 'Evaluate fit for a Java Spring Boot SQL Backend role with Postman and JMeter',
  },
  ai: {
    label: 'AI Systems',
    roleTitle: 'Local-First AI & Agentic Engineer',
    highlights: [
      'Built Aura (2026): 54 FastAPI endpoints routing across 6 local LLMs via Ollama.',
      'SQLite FTS5 + vector embeddings memory, gate-first router & read-only connectors.',
      'Secured with approval gates, SSRF guard, sandbox, audit ledger & 493 tests.',
    ],
    stack: ['Python', 'FastAPI', 'Ollama', 'SQLite FTS5', 'React', 'TypeScript'],
    prompt: 'Walk me through the Aura AI Assistant architecture',
  },
  fullstack: {
    label: 'Full-Stack',
    roleTitle: 'Full-Stack Python / Java / TS Builder',
    highlights: [
      'Built Hero Parts (Ajeet Auto Centre): FastAPI + SQLite WAL stock & GST billing app.',
      'Frontend delivery in React, Angular, TypeScript, JavaScript, JSP & Bootstrap.',
      '9.16 B.Tech CSE CGPA + 1,100+ problems solved (300+ LeetCode, 800+ CodeChef).',
    ],
    stack: ['React', 'Angular', 'TypeScript', 'FastAPI', 'Spring Boot', 'Docker'],
    prompt: 'Tell me about Hero Parts Ajeet Auto Centre',
  },
};

const ROTATING_MODES = [
  'Java & Spring Boot Services @ TCS',
  'Gate-First AI Orchestration (Aura · 54 Endpoints)',
  'FastAPI + SQLite GST Platform (Hero Parts)',
  '1,100+ Problems Solved · 9.16 B.Tech CGPA',
];

const COMPETENCY_PILLARS = [
  {
    id: 'backend',
    label: 'Backend & APIs',
    detail: 'Java · Spring Boot · FastAPI · SQL',
    prompt: 'What is his Java & Spring Boot experience at TCS?',
  },
  {
    id: 'ai',
    label: 'AI & Agentic',
    detail: 'Ollama 6-LLM · SQLite FTS5 · Gate-First',
    prompt: 'Walk me through the Aura AI Assistant architecture',
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Web',
    detail: 'React · Angular · TypeScript · JSP',
    prompt: 'Tell me about Hero Parts Ajeet Auto Centre',
  },
  {
    id: 'qa',
    label: 'QA & Observability',
    detail: '493 Tests · Postman · JMeter · Grafana · Splunk',
    prompt: 'Evaluate fit for Postman JMeter HP LoadRunner Splunk Grafana',
  },
  {
    id: 'dsa',
    label: 'CS & Algorithms',
    detail: '9.16 CGPA · 300+ LeetCode · 800+ CodeChef',
    prompt: 'Show LeetCode, CodeChef & technical skills',
  },
];

export function HeroSection({ onAskPrompt, onOpenPalette }: HeroSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [modeIndex, setModeIndex] = useState(0);
  const [track, setTrack] = useState<RecruiterTrack>('backend');

  useEffect(() => {
    const id = window.setInterval(() => {
      setModeIndex((prev) => (prev + 1) % ROTATING_MODES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onAskPrompt('Copy email to contact Lovekush');
    }
  };

  const handleCopyRecruiterPitch = async () => {
    const summary = [
      `${PROFILE.name} — System Engineer @ TCS (May 2025–Present) | ${PROFILE.location}`,
      `Backend & AI: Java, Spring Boot, SQL, Python, FastAPI, React, Angular, TypeScript, Ollama, SQLite`,
      `Flagship Builds: Aura AI Assistant (54 endpoints, 6 LLMs, 493 tests) & Hero Parts GST App`,
      `Academics & DSA: B.Tech CSE 9.16 CGPA | 300+ LeetCode + 800+ CodeChef | ${PROFILE.email} | ${PROFILE.phone}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2400);
    } catch {
      onAskPrompt('Why hire Lovekush Kumar?');
    }
  };

  const activeTrack = TRACK_DETAILS[track];

  return (
    <section id="top" className="relative overflow-hidden border-b border-cyan-500/20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(34,211,238,0.18),_transparent_52%),radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.15),_transparent_48%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left Editorial Dossier */}
          <HudReveal direction="left" delayMs={0} className="lg:col-span-7 min-w-0 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.18)]">
                  <Building2 className="h-3.5 w-3.5" />
                  TCS · System Engineer (May 2025 – Present)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 text-cyan-300">
                  <Radar className="h-3 w-3 animate-pulse" />
                  OPEN TO HIGH-IMPACT ROLES
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-0.5 text-slate-300">
                  <MapPin className="h-3 w-3 text-sky-400" />
                  {PROFILE.location}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                <span className="bg-gradient-to-r from-white via-cyan-100 to-emerald-300 bg-clip-text text-transparent">
                  {PROFILE.name}
                </span>
              </h1>

              <p className="mt-2 font-display text-lg font-medium text-cyan-300 sm:text-xl">
                {PROFILE.headline}
              </p>

              <div className="mt-2.5 flex max-w-full items-center gap-2 rounded-lg border border-cyan-500/30 bg-slate-950/80 px-3 py-1 font-mono text-[11px] text-emerald-300 sm:inline-flex">
                <Zap className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                <span className="shrink-0 text-slate-400">SIGNAL:</span>
                <span className="truncate text-white">{ROTATING_MODES[modeIndex]}</span>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {PROFILE.subheadline}
              </p>
            </div>

            {/* High-Conversion Recruiter Action Row */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onAskPrompt('Draft an email to contact Lovekush')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.34)] transition hover:brightness-110 cursor-pointer"
              >
                <CalendarCheck className="h-4 w-4" />
                Schedule Interview
              </button>
              <button
                type="button"
                onClick={() => onAskPrompt('Why hire Lovekush Kumar?')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Why Hire Me (30s Brief)
              </button>
              <button
                type="button"
                onClick={handleCopyRecruiterPitch}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 font-mono text-[11px] text-cyan-200 transition hover:bg-cyan-500/20 cursor-pointer"
              >
                {copiedPitch ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Pitch Copied!
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-3.5 w-3.5" />
                    Copy Summary
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-[11px] text-slate-200 transition hover:border-slate-500 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 text-slate-400" />
                Print Resume
              </button>
              <button
                type="button"
                onClick={onOpenPalette}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-[11px] text-cyan-300 transition hover:border-cyan-400/60 cursor-pointer"
              >
                Ctrl+K
              </button>
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-[11px] text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-300"
              >
                GitHub
                <ExternalLink className="h-3 w-3 text-cyan-400" />
              </a>
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-[11px] text-slate-200 transition hover:border-sky-400/60 hover:text-sky-300"
              >
                LinkedIn
                <ExternalLink className="h-3 w-3 text-sky-400" />
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 font-mono text-[11px] text-slate-300 transition hover:border-cyan-500/40 hover:text-white cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-cyan-400" />
                    {PROFILE.email}
                  </>
                )}
              </button>
            </div>
          </HudReveal>

          {/* Right Interactive Recruiter Role-Lens HUD */}
          <HudReveal direction="right" delayMs={120} className="lg:col-span-5 min-w-0">
            <div className="glass-panel hud-corners flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-cyan-300">
                    <Briefcase className="h-3.5 w-3.5" />
                    HIRING FAST-TRACK // PICK YOUR ROLE
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    VERIFIED
                  </span>
                </div>

                {/* Role Switcher Tabs */}
                <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/90 p-1">
                  {(Object.keys(TRACK_DETAILS) as RecruiterTrack[]).map((key) => {
                    const active = track === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setTrack(key)}
                        className={`rounded-lg px-2 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-cyan-500/25 to-emerald-500/25 text-white border border-cyan-400/50'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {TRACK_DETAILS[key].label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 flex items-center gap-2 font-display text-sm font-bold text-white">
                  <Cpu className="h-4 w-4 text-emerald-400" />
                  {activeTrack.roleTitle}
                </div>

                <ul className="mt-2.5 space-y-2">
                  {activeTrack.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs leading-snug text-slate-300"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeTrack.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAskPrompt(activeTrack.prompt)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 font-mono text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Run Deep {activeTrack.label} Audit →
              </button>
            </div>
          </HudReveal>
        </div>

        {/* Compact Key Metrics Strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:grid-cols-4">
          {KEY_METRICS.map((metric, idx) => (
            <HudReveal
              key={metric.id}
              direction="up"
              delayMs={idx * 80}
              className="h-full min-w-0"
            >
              <div className="glass-panel hud-corners h-full rounded-xl p-3.5 transition hover:-translate-y-0.5 hover:border-cyan-400/60">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
                  <div className="font-display text-2xl font-bold text-white">
                    {metric.value}
                  </div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    {metric.label}
                  </div>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">{metric.detail}</div>
              </div>
            </HudReveal>
          ))}
        </div>

        {/* 5-Pillar Verified Competency Strip */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 min-[440px]:grid-cols-2 lg:grid-cols-5">
          {COMPETENCY_PILLARS.map((pillar, idx) => (
            <HudReveal key={pillar.id} direction="up" delayMs={idx * 65} className="min-w-0">
              <button
                type="button"
                onClick={() => onAskPrompt(pillar.prompt)}
                className="group w-full rounded-xl border border-slate-800/90 bg-slate-950/75 px-3.5 py-2.5 text-left transition hover:border-cyan-400/60 hover:bg-cyan-500/10 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold text-emerald-300 group-hover:text-cyan-200">
                  <span>{pillar.label}</span>
                  <Layers className="h-3 w-3 text-slate-500 group-hover:text-cyan-400" />
                </div>
                <div className="mt-1 truncate text-[11px] text-slate-400 group-hover:text-slate-200">
                  {pillar.detail}
                </div>
              </button>
            </HudReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
