import { useState } from 'react';
import {
  Award,
  Briefcase,
  Code2,
  GraduationCap,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  CODING_PLATFORMS,
  EDUCATION,
  EXPERIENCE,
  SKILL_GROUPS,
} from '../data/resume';
import { HudReveal } from './HudReveal';

interface ExperienceAndCredentialsProps {
  onAskPrompt: (prompt: string) => void;
}

export function ExperienceAndCredentials({
  onAskPrompt,
}: ExperienceAndCredentialsProps) {
  const [skillFilter, setSkillFilter] = useState('');

  const normalizedFilter = skillFilter.trim().toLowerCase();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-7 pb-4 sm:px-6 lg:px-8 space-y-7">
      {/* Experience + Coding Platforms */}
      <section id="experience" className="grid gap-6 lg:grid-cols-12">
        <HudReveal direction="left" delayMs={0} className="lg:col-span-7 min-w-0">
          <div className="glass-panel hud-corners h-full rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-400">
            <Briefcase className="h-4 w-4" />
            Professional Experience
          </div>
          {EXPERIENCE.map((exp) => (
            <div key={exp.id} className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-white">
                  {exp.company}
                </h2>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 font-mono text-xs text-emerald-300">
                  {exp.period}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                <span className="font-semibold text-sky-300">{exp.role}</span>
                {exp.client && (
                  <>
                    <span className="text-slate-600">•</span>
                    <span className="text-emerald-300">Client: {exp.client}</span>
                  </>
                )}
                <span className="text-slate-600">•</span>
                <span>{exp.domain}</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{exp.location}</span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {exp.bullets.map((b, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-2">
                {exp.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
          </div>
        </HudReveal>

        <HudReveal direction="right" delayMs={120} className="lg:col-span-5 min-w-0">
          <div className="glass-panel hud-corners h-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-400">
                <Trophy className="h-4 w-4" />
                Competitive Programming
              </div>
              <button
                type="button"
                onClick={() => onAskPrompt('Show LeetCode, CodeChef & technical skills')}
                className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300 transition hover:bg-amber-500/20 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                Inspect
              </button>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              1,100+ Problems Solved
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Consistent algorithmic problem solving across data structures, algorithms, and timed contests.
            </p>

            {/* Ratio Progress Bar */}
            <div className="mt-4">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="bg-amber-400"
                  style={{ width: '27%' }}
                  title="LeetCode: 300+"
                />
                <div
                  className="bg-cyan-400"
                  style={{ width: '73%' }}
                  title="CodeChef: 800+"
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
                <span className="text-amber-300">LeetCode 300+</span>
                <span className="text-cyan-300">CodeChef 800+</span>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {CODING_PLATFORMS.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-amber-500/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-semibold text-white">
                      {cp.platform}
                    </span>
                    <span className="font-mono text-xl font-bold text-amber-400">
                      {cp.solved}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{cp.description}</p>
                </div>
              ))}
            </div>
          </div>
          </div>
        </HudReveal>
      </section>

      {/* Technical Skills Matrix */}
      <section id="skills" className="glass-panel hud-corners rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-400">
              <Code2 className="h-4 w-4" />
              Technical Stack
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Skills, Tools &amp; Core Coursework
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Click any skill chip to evaluate role fit in the Portfolio Agent Console.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="Filter skills (e.g. JMeter, Postman, Grafana)..."
              className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 py-2 pl-9 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 lg:grid-cols-4">
          {SKILL_GROUPS.map((group, idx) => (
            <HudReveal
              key={group.id}
              direction="up"
              delayMs={idx * 90}
              className="h-full min-w-0"
            >
              <div className="h-full rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                {group.category}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => {
                  const isMatch =
                    normalizedFilter.length > 0 &&
                    item.toLowerCase().includes(normalizedFilter);
                  const isDimmed = normalizedFilter.length > 0 && !isMatch;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onAskPrompt(`Evaluate fit for ${item}`)}
                      title={`Ask Portfolio Agent about ${item}`}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                        isMatch
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : isDimmed
                            ? 'border-slate-800/60 bg-slate-900/40 text-slate-600'
                            : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-cyan-400/60 hover:bg-cyan-500/10 hover:text-cyan-200'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              </div>
            </HudReveal>
          ))}
        </div>
      </section>

      {/* Education & Certifications */}
      <section id="education" className="grid gap-6 lg:grid-cols-12">
        <HudReveal direction="left" delayMs={0} className="lg:col-span-7 min-w-0">
          <div className="glass-panel hud-corners h-full rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-400">
            <GraduationCap className="h-4 w-4" />
            Education
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Academic Background
          </h2>

          <div className="mt-5 space-y-4">
            {EDUCATION.map((edu, idx) => (
              <HudReveal key={edu.id} direction="up" delayMs={idx * 90}>
                <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {edu.institution}
                    </h3>
                    <span className="font-mono text-xs text-slate-400">
                      {edu.period}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-slate-300">{edu.degree}</span>
                    <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs text-emerald-300">
                      {edu.score}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{edu.location}</div>
                </div>
              </HudReveal>
            ))}
          </div>
          </div>
        </HudReveal>

        <HudReveal direction="right" delayMs={120} className="lg:col-span-5 min-w-0">
          <div className="glass-panel hud-corners h-full rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-400">
            <Award className="h-4 w-4" />
            Certifications
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Verified Training
          </h2>

          <div className="mt-5 space-y-3">
            {CERTIFICATIONS.map((cert, idx) => (
              <HudReveal key={cert.id} direction="up" delayMs={idx * 90}>
                <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {cert.title}
                    </h3>
                    {cert.status && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                        {cert.status}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-400">
                    Issuer: {cert.issuer}
                  </div>
                </div>
              </HudReveal>
            ))}
          </div>
          </div>
        </HudReveal>
      </section>
    </div>
  );
}
