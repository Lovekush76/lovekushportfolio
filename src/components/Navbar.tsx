import {
  Command,
  Gauge,
  Palette,
  Radar,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { PROFILE } from '../data/resume';
import type { CrawlerMode, HudTheme } from './CrawlerBackdrop';

interface NavbarProps {
  auditCount: number;
  hudTheme: HudTheme;
  crawlerMode: CrawlerMode;
  onCycleTheme: () => void;
  onCycleCrawlerMode: () => void;
  onOpenPalette: () => void;
  onFocusAgent: () => void;
}

const TELEMETRY_ITEMS = [
  'CRAWLERS: 4 AUTONOMOUS UNITS ACTIVE',
  'ROUTER: GATE-FIRST INTENT ENGINE ARMED',
  'AURA AI: 54 ENDPOINTS · 6 LOCAL LLMS',
  'HERO PARTS: FASTAPI + SQLITE GST BILLING',
  'MEMORY: SQLITE FTS5 + VECTOR EMBEDDINGS',
  'VERIFICATION: 493 AUTOMATED TESTS / 24 MODULES',
  'EXPERIENCE: TCS SYSTEM ENGINEER (JAVA / SPRING BOOT)',
  'PROBLEM SOLVED: 300+ LEETCODE · 800+ CODECHEF',
];

export function Navbar({
  auditCount,
  hudTheme,
  crawlerMode,
  onCycleTheme,
  onCycleCrawlerMode,
  onOpenPalette,
  onFocusAgent,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/25 bg-[#04070D]/85 backdrop-blur-xl">
      {/* Futuristic Telemetry Ticker */}
      <div className="overflow-hidden border-b border-slate-800/80 bg-slate-950/90 py-1">
        <div className="animate-ticker font-mono text-[10px] tracking-wider text-cyan-300/85">
          {[...TELEMETRY_ITEMS, ...TELEMETRY_ITEMS].map((item, idx) => (
            <span key={idx} className="mx-6 inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/50 bg-cyan-500/10 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.28)] transition group-hover:border-emerald-400 group-hover:text-emerald-300">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <div className="font-display text-sm font-semibold tracking-tight text-white">
              {PROFILE.name}
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              NEURAL HUD // GATE-FIRST AGENT
            </div>
          </div>
        </a>

        <nav className="hidden items-center gap-5 text-xs font-medium text-slate-400 lg:flex">
          <a href="#projects" className="transition hover:text-cyan-300">
            Systems
          </a>
          <a href="#agent-console" className="transition hover:text-emerald-300">
            Agent Copilot
          </a>
          <a href="#crawlers" className="inline-flex items-center gap-1 transition hover:text-cyan-300">
            <Radar className="h-3.5 w-3.5 text-cyan-400" />
            Crawlers
          </a>
          <a href="#experience" className="transition hover:text-cyan-300">
            Experience
          </a>
          <a href="#skills" className="transition hover:text-cyan-300">
            Skills
          </a>
          <a href="#education" className="transition hover:text-cyan-300">
            Education
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCycleCrawlerMode}
            title="Cycle background crawler intensity"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[10px] uppercase text-cyan-300 transition hover:border-cyan-500/50 sm:inline-flex cursor-pointer"
          >
            <Gauge className="h-3.5 w-3.5" />
            {crawlerMode}
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            title="Switch futuristic HUD palette"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[10px] uppercase text-purple-300 transition hover:border-purple-400/50 sm:inline-flex cursor-pointer"
          >
            <Palette className="h-3.5 w-3.5" />
            {hudTheme}
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            title="Open Command Palette (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-200 cursor-pointer"
          >
            <Command className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Ctrl+K</span>
          </button>

          <span
            title="Audit Ledger entries recorded this session"
            className="hidden items-center gap-1.5 rounded-full border border-cyan-500/25 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-300 xl:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {auditCount}
          </span>

          <button
            type="button"
            onClick={onFocusAgent}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-[0_0_22px_rgba(34,211,238,0.3)] transition hover:brightness-110 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Agent
          </button>
        </div>
      </div>
    </header>
  );
}
