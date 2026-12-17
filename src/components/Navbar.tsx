import { useState } from 'react';
import {
  Command,
  Gauge,
  Menu,
  Palette,
  Radar,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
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

const NAV_LINKS = [
  { href: '#projects', label: 'Systems' },
  { href: '#agent-console', label: 'Copilot' },
  { href: '#crawlers', label: 'Crawlers' },
  { href: '#experience', label: 'Experience' },
  { href: '#skills', label: 'Skills' },
  { href: '#education', label: 'Education' },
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/25 bg-[#04070D]/88 backdrop-blur-xl">
      {/* Futuristic Telemetry Ticker */}
      <div className="overflow-hidden border-b border-slate-800/80 bg-slate-950/90 py-1">
        <div className="animate-ticker font-mono text-[10px] tracking-wider text-cyan-300/85">
          {[...TELEMETRY_ITEMS, ...TELEMETRY_ITEMS].map((item, idx) => (
            <span key={idx} className="mx-5 inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-2.5 group">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/50 bg-cyan-500/10 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.28)] transition group-hover:border-emerald-400 group-hover:text-emerald-300 sm:h-9 sm:w-9">
            <Terminal className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-semibold tracking-tight text-white">
              {PROFILE.name}
            </div>
            <div className="flex items-center gap-1.5 truncate font-mono text-[9.5px] text-cyan-400 sm:text-[10px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
              <span className="truncate">NEURAL HUD // AGENT</span>
            </div>
          </div>
        </a>

        <nav className="hidden items-center gap-5 text-xs font-medium text-slate-400 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1 transition hover:text-cyan-300"
            >
              {link.label === 'Crawlers' && (
                <Radar className="h-3.5 w-3.5 text-cyan-400" />
              )}
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onCycleCrawlerMode}
            title="Cycle background crawler intensity"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[10px] uppercase text-cyan-300 transition hover:border-cyan-500/50 md:inline-flex cursor-pointer"
          >
            <Gauge className="h-3.5 w-3.5" />
            {crawlerMode}
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            title="Switch futuristic HUD palette"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[10px] uppercase text-purple-300 transition hover:border-purple-400/50 md:inline-flex cursor-pointer"
          >
            <Palette className="h-3.5 w-3.5" />
            {hudTheme}
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            title="Open Command Palette (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2 py-1.5 font-mono text-[11px] text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-200 sm:px-2.5 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-[0_0_22px_rgba(34,211,238,0.3)] transition hover:brightness-110 sm:px-3.5 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">Ask Agent</span>
            <span className="min-[380px]:hidden">Agent</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-300 transition hover:border-cyan-400/50 hover:text-white lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-800/80 bg-[#050912]/95 px-4 py-3 lg:hidden">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-center font-mono text-[11px] text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 md:hidden">
            <button
              type="button"
              onClick={onCycleCrawlerMode}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-[10px] uppercase text-cyan-300 cursor-pointer"
            >
              <Gauge className="h-3.5 w-3.5" />
              Crawlers: {crawlerMode}
            </button>
            <button
              type="button"
              onClick={onCycleTheme}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-[10px] uppercase text-purple-300 cursor-pointer"
            >
              <Palette className="h-3.5 w-3.5" />
              Theme: {hudTheme}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
