import { useEffect, useState } from 'react';
import {
  Bot,
  Command,
  Compass,
  ExternalLink,
  Palette,
  Radar,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { PROFILE } from '../data/resume';
import type { CrawlerMode, HudTheme } from './CrawlerBackdrop';

interface CommandAction {
  id: string;
  category: 'Agent Query' | 'Navigation' | 'HUD Mode' | 'Links';
  label: string;
  hint: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onAskPrompt: (prompt: string) => void;
  onChangeTheme: (theme: HudTheme) => void;
  onChangeCrawlerMode: (mode: CrawlerMode) => void;
}

export function CommandPalette({
  open,
  onClose,
  onAskPrompt,
  onChangeTheme,
  onChangeCrawlerMode,
}: CommandPaletteProps) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const jumpTo = (id: string) => {
    onClose();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const actions: CommandAction[] = [
    {
      id: 'q-aura',
      category: 'Agent Query',
      label: 'Inspect Aura — AI Assistant Architecture',
      hint: '54 endpoints · 6 LLMs · 493 tests',
      run: () => {
        onClose();
        onAskPrompt('Walk me through the Aura AI Assistant architecture');
      },
    },
    {
      id: 'q-hero',
      category: 'Agent Query',
      label: 'Inspect Hero Parts — Ajeet Auto Centre',
      hint: 'FastAPI · SQLite WAL · GST Billing',
      run: () => {
        onClose();
        onAskPrompt('Tell me about Hero Parts Ajeet Auto Centre');
      },
    },
    {
      id: 'q-tcs',
      category: 'Agent Query',
      label: 'Check TCS System Engineer Experience',
      hint: 'Java · Spring Boot · SQL',
      run: () => {
        onClose();
        onAskPrompt('What is his Java & Spring Boot experience at TCS?');
      },
    },
    {
      id: 'q-contact',
      category: 'Agent Query',
      label: 'Schedule Interview / Send Direct Email',
      hint: 'Opens direct email & Gmail composer',
      run: () => {
        onClose();
        onAskPrompt('Draft an email to contact Lovekush');
      },
    },
    {
      id: 'q-print',
      category: 'Navigation',
      label: 'Print / Save 1-Page ATS Resume PDF',
      hint: 'Opens clean single-page resume print sheet',
      run: () => {
        onClose();
        window.setTimeout(() => window.print(), 120);
      },
    },
    {
      id: 'nav-crawlers',
      category: 'Navigation',
      label: 'Jump to Autonomous Crawler Swarm',
      hint: '#crawlers',
      run: () => jumpTo('crawlers'),
    },
    {
      id: 'nav-projects',
      category: 'Navigation',
      label: 'Jump to Engineered Systems',
      hint: '#projects',
      run: () => jumpTo('projects'),
    },
    {
      id: 'nav-skills',
      category: 'Navigation',
      label: 'Jump to Skills, Tools & Problems Solved',
      hint: '#skills',
      run: () => jumpTo('skills'),
    },
    {
      id: 'hud-overdrive',
      category: 'HUD Mode',
      label: 'Set Crawlers: Overdrive Mode',
      hint: 'High-speed swarm canvas',
      run: () => {
        onChangeCrawlerMode('overdrive');
        onClose();
      },
    },
    {
      id: 'hud-cyber',
      category: 'HUD Mode',
      label: 'Switch HUD Theme: Cyber Cyan',
      hint: 'Default neon cyan/emerald',
      run: () => {
        onChangeTheme('cyber');
        onClose();
      },
    },
    {
      id: 'hud-matrix',
      category: 'HUD Mode',
      label: 'Switch HUD Theme: Emerald Matrix',
      hint: 'Green phosphor matrix',
      run: () => {
        onChangeTheme('matrix');
        onClose();
      },
    },
    {
      id: 'hud-quantum',
      category: 'HUD Mode',
      label: 'Switch HUD Theme: Quantum Violet',
      hint: 'Violet / plasma blue',
      run: () => {
        onChangeTheme('quantum');
        onClose();
      },
    },
    {
      id: 'link-github',
      category: 'Links',
      label: 'Open GitHub Profile (Lovekush76)',
      hint: 'github.com/Lovekush76',
      run: () => {
        window.open(PROFILE.links.github, '_blank', 'noopener,noreferrer');
        onClose();
      },
    },
    {
      id: 'link-linkedin',
      category: 'Links',
      label: 'Open LinkedIn Profile',
      hint: 'linkedin.com/in/lovekush-kumar-9478b4183',
      run: () => {
        window.open(PROFILE.links.linkedin, '_blank', 'noopener,noreferrer');
        onClose();
      },
    },
  ];

  const filtered = actions.filter(
    (a) =>
      a.label.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase()) ||
      a.hint.toLowerCase().includes(search.toLowerCase())
  );

  const iconFor = (cat: CommandAction['category']) => {
    switch (cat) {
      case 'Agent Query':
        return <Bot className="h-4 w-4 text-emerald-400" />;
      case 'Navigation':
        return <Compass className="h-4 w-4 text-cyan-400" />;
      case 'HUD Mode':
        return <Palette className="h-4 w-4 text-purple-400" />;
      case 'Links':
        return <ExternalLink className="h-4 w-4 text-sky-400" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-3 pt-6 backdrop-blur-md sm:px-4 sm:pt-20"
      onClick={onClose}
    >
      <div
        className="glass-panel hud-corners w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-950/80 px-4 py-3">
          <Search className="h-4 w-4 text-cyan-400" />
          <input
            autoFocus
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type a command, project, HUD theme, or agent query..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-800 bg-slate-900 p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-2 sm:max-h-96">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center font-mono text-xs text-slate-500">
              No matching command. Try pressing Enter in the Agent Console.
            </div>
          ) : (
            filtered.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={action.run}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-cyan-500/10 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90">
                    {iconFor(action.category)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-100">
                      {action.label}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {action.hint}
                    </div>
                  </div>
                </div>
                <span className="rounded border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                  {action.category}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-950/80 px-4 py-2 font-mono text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Command className="h-3 w-3 text-cyan-400" />
            NEURAL COMMAND PALETTE
          </span>
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Radar className="h-3 w-3 text-emerald-400" />
              CRAWLERS SYNCED
            </span>
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3 w-3 text-amber-400" />
              ESC TO CLOSE
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
