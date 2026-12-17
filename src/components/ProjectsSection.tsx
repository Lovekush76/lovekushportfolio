import { useEffect, useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  Cpu,
  Layers,
  Play,
  Shield,
  Sparkles,
} from 'lucide-react';
import { PROJECTS, type RoleLens } from '../data/resume';
import { HudReveal } from './HudReveal';

interface ProjectsSectionProps {
  onAskPrompt: (prompt: string) => void;
}

const LENSES: Array<{ id: RoleLens; label: string }> = [
  { id: 'all', label: `All Systems (${PROJECTS.length})` },
  { id: 'ai-systems', label: 'AI & Agentic' },
  { id: 'backend', label: 'Java & API Backend' },
  { id: 'fullstack', label: 'Full-Stack Web' },
];

export function ProjectsSection({ onAskPrompt }: ProjectsSectionProps) {
  const [selectedLens, setSelectedLens] = useState<RoleLens>('all');
  const [activeModuleId, setActiveModuleId] = useState<string>('gate-router');
  const [simulating, setSimulating] = useState(false);

  const visibleProjects = PROJECTS.filter((p) =>
    selectedLens === 'all' ? true : p.roleLenses.includes(selectedLens)
  );

  const featured = visibleProjects.find((p) => p.featured);
  const secondary = visibleProjects.filter((p) => !p.featured);
  const activeModule =
    featured?.architectureModules?.find((m) => m.id === activeModuleId) ??
    featured?.architectureModules?.[0];

  useEffect(() => {
    if (!simulating || !featured?.architectureModules?.length) return;
    const modules = featured.architectureModules;
    let idx = 0;
    setActiveModuleId(modules[0].id);
    const id = window.setInterval(() => {
      idx += 1;
      if (idx >= modules.length) {
        setSimulating(false);
        window.clearInterval(id);
        return;
      }
      setActiveModuleId(modules[idx].id);
    }, 750);
    return () => window.clearInterval(id);
  }, [simulating, featured]);

  return (
    <section
      id="projects"
      className="border-t border-slate-800/70 bg-slate-950/30 py-9"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HudReveal direction="up" delayMs={0}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-400">
              <Layers className="h-4 w-4" />
              Engineered Systems
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Flagship AI &amp; Full-Stack Projects
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            {LENSES.map((lens) => (
              <button
                key={lens.id}
                type="button"
                onClick={() => setSelectedLens(lens.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  selectedLens === lens.id
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lens.label}
              </button>
            ))}
          </div>
          </div>
        </HudReveal>

        {/* Featured AI Assistant Card */}
        {featured && (
          <HudReveal direction="scale" delayMs={90}>
            <div className="mt-5 glass-panel hud-corners rounded-2xl p-5 sm:p-6 border-emerald-500/30">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 font-mono text-xs text-emerald-300">
                    <Cpu className="h-3.5 w-3.5" />
                    FLAGSHIP AGENTIC BUILD · {featured.year}
                  </span>
                  {featured.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                    >
                      {h}
                    </span>
                  ))}
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                  {featured.title}
                </h3>
                <p className="mt-1.5 max-w-3xl text-sm text-slate-300">
                  {featured.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskPrompt('Walk me through the Aura AI Assistant architecture')
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask Agent About This
              </button>
            </div>

            {/* Interactive 6-Module Architecture Explorer */}
            {featured.architectureModules && activeModule && (
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-300">
                    <Shield className="h-4 w-4 text-emerald-400" />
                    Interactive System Blueprint — Click a subsystem
                  </div>
                  <button
                    type="button"
                    onClick={() => setSimulating(true)}
                    disabled={simulating}
                    className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-60 cursor-pointer"
                  >
                    <Play className="h-3 w-3" />
                    {simulating ? 'Simulating Flow...' : 'Simulate Pipeline'}
                  </button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {featured.architectureModules.map((mod) => {
                    const selected = mod.id === activeModule.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setActiveModuleId(mod.id)}
                        className={`rounded-lg border p-3 text-left transition cursor-pointer ${
                          selected
                            ? 'border-emerald-500/60 bg-emerald-500/10'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                          {mod.layer}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-white">
                          {mod.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 rounded-lg border border-slate-800/80 bg-slate-900/70 p-3.5">
                  <span className="font-mono text-xs text-emerald-400">
                    [{activeModule.layer}] {activeModule.name}:{' '}
                  </span>
                  <span className="text-xs leading-relaxed text-slate-300">
                    {activeModule.summary}
                  </span>
                </div>
              </div>
            )}

            <ul className="mt-5 space-y-2">
              {featured.bullets.map((b, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              {featured.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
            </div>
          </HudReveal>
        )}

        {/* Secondary Enterprise / Web Projects Grid (2x2 tablet, 4-up desktop) */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {secondary.map((project, idx) => (
            <HudReveal
              key={project.id}
              direction="up"
              delayMs={idx * 100}
              className="h-full min-w-0"
            >
              <article className="glass-panel hud-corners flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5 transition hover:border-cyan-400/50">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-400">
                    <Boxes className="h-3.5 w-3.5" />
                    {project.year}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAskPrompt(`Tell me about the ${project.title} project`)
                    }
                    className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-[10px] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer"
                  >
                    Ask Agent
                  </button>
                </div>

                <h3 className="mt-2.5 font-display text-lg font-bold leading-snug text-white">
                  {project.title}
                </h3>
                <p className="mt-1 text-[11.5px] leading-snug text-slate-400">
                  {project.tagline}
                </p>

                <ul className="mt-3 space-y-1.5">
                  {project.bullets.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-300"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-3">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-slate-800 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              </article>
            </HudReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
